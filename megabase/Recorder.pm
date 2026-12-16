package Recorder;

use strict;
use warnings;
use Digest::SHA qw(sha256_hex);
use Encode qw(encode_utf8);
use Fcntl qw(O_CREAT O_NOFOLLOW O_RDWR LOCK_EX);
use File::Basename qw(dirname);
use File::Temp qw(tempfile);
use JSON::PP qw(decode_json encode_json);
use Time::HiRes qw(time);

sub record {
    my ($dir, $kind, $roots) = @_;
    my ($source, $cwd) = ('codex', $ENV{FOLEY_CODEX_CWD});

    # Claude calls play.sh directly. Manual sample playback is not work.
    unless (defined $cwd) {
        return unless -p STDIN || -S STDIN || -f STDIN;
        my $input = do { local $/; <STDIN> };
        my $hook = decode_json($input // '');
        return unless ref($hook) eq 'HASH' && $hook->{hook_event_name};
        ($source, $cwd) = ('claude', $hook->{cwd});
    } else {
        $cwd = Encode::decode_utf8($cwd);
    }
    return unless defined $cwd && !ref($cwd) && $cwd =~ m{^/};
    $cwd =~ s{/+$}{};
    $cwd = configured_root($cwd, $roots) // project_root($cwd);
    my ($name) = $cwd =~ m{([^/]+)$};
    return unless defined $name;
    my $id = substr(sha256_hex(encode_utf8($cwd)), 0, 16);

    edit($dir, sub {
        my ($state) = @_;
        my $event = {
            seq => ++$state->{seq}, at => int(time * 1000),
            project => $id, source => $source, kind => $kind,
        };
        my $project = $state->{projects}{$id} //= {
            name => $name, first => $event->{seq}, modules => 0,
        };
        $project->{source} = $source;
        # A before/after pair builds once, even if audio is on cooldown.
        $project->{modules}++ if $kind =~ /^(start|build|tool-post|complete)$/;
        push @{$state->{recent}}, $event;
        shift @{$state->{recent}} while @{$state->{recent}} > 64;
    });
}

# Match lexically so even missing or inaccessible subdirectories work.
# Keep the original cwd for Git and hashing when no rule applies.
sub normalized_path {
    my ($path) = @_;
    my @parts;
    for my $part (split m{/}, $path) {
        next if $part eq '' || $part eq '.';
        if ($part eq '..') {
            pop @parts;
        } else {
            push @parts, $part;
        }
    }
    return '/' . join('/', @parts);
}

sub configured_root {
    my ($cwd, $roots) = @_;
    return unless ref($roots) eq 'ARRAY';
    my $path = normalized_path($cwd);
    my $home = Encode::decode_utf8($ENV{HOME} // '');
    my $best;
    for my $entry (@$roots) {
        next if !defined($entry) || ref($entry) || $entry =~ /\0/;
        my $root = $entry;
        $root =~ s{\A~/}{$home/} if $home =~ m{\A/};
        next unless $root =~ m{\A/};
        $root = normalized_path($root);
        next if $root eq '/' || index("$path/", "$root/") != 0;
        $best = $root if !defined($best) || length($root) > length($best);
    }
    return $best;
}

# Git lists the main checkout first, including when invoked from a linked
# worktree or a subdirectory. Do not infer identity from folder names.
sub project_root {
    my ($cwd) = @_;
    my $root = encode_utf8($cwd);
    while (!-e "$root/.git") {
        my $parent = dirname($root);
        return $cwd if $root eq $parent;
        $root = $parent;
    }
    local %ENV = %ENV;
    delete @ENV{qw(GIT_DIR GIT_WORK_TREE GIT_COMMON_DIR)};
    my $pid = open my $git, '-|';
    return $cwd unless defined $pid;
    unless ($pid) {
        open STDERR, '>', '/dev/null' or exit 1;
        exec 'git', '-C', $root, 'worktree', 'list', '--porcelain', '-z' or exit 1;
    }
    my $list = do { local $/; <$git> };
    close $git or return $cwd;
    return $cwd unless $list =~ /\Aworktree (\/[^\0]+)\0/;
    return Encode::decode_utf8($1);
}

sub edit {
    my ($dir, $change) = @_;
    # Lock a stable inode across the read/modify/rename cycle. Readers
    # (including the display server) only ever see complete snapshots.
    sysopen my $lock, "$dir/lock", O_RDWR | O_CREAT | O_NOFOLLOW, 0600 or die $!;
    flock($lock, LOCK_EX) or die $!;
    my $path = "$dir/city.json";
    my $state = { seq => 0, projects => {}, recent => [] };
    if (-e $path) {
        open my $in, '<:raw', $path or die $!;
        $state = decode_json(do { local $/; <$in> });
    }
    $change->($state);
    my ($out, $tmp) = tempfile('snapshot-XXXXXX', DIR => $dir, UNLINK => 1);
    print {$out} encode_json($state) or die $!;
    close $out or die $!;
    rename $tmp, $path or die $!;
}

# View changes use the same lock as agent events and never advance seq.
sub manage {
    my ($dir, $action, $id) = @_;
    edit($dir, sub {
        my ($state) = @_;
        if ($action eq 'center' && ($id eq 'largest' || $id eq 'chronological')) {
            $state->{center} = $id;
            return;
        }
        my $project = $state->{projects}{$id} or die "Unknown project";
        if ($action eq 'center' && !$project->{archived}) {
            $state->{center} = $id;
        } elsif ($action eq 'archive') {
            $project->{archived} = JSON::PP::true;
            delete $state->{center} if ($state->{center} // '') eq $id;
        } elsif ($action eq 'restore') {
            delete $project->{archived};
        } else {
            die "Invalid action";
        }
    });
}

# Only merge an explicitly identified pair. Keep the original snapshot as a
# private hard link before the atomic replacement, under the same writer lock.
sub merge_projects {
    my ($dir, $target, $old) = @_;
    die "Invalid pair" if $target eq $old;
    edit($dir, sub {
        my ($state) = @_;
        my $to = $state->{projects}{$target} or die "Unknown destination";
        my $from = delete $state->{projects}{$old} or die "Unknown source";
        $state->{center} = $target if ($state->{center} // '') eq $old;
        $to->{modules} += $from->{modules};
        $to->{first} = $from->{first} if $from->{first} < $to->{first};
        for my $event (@{$state->{recent}}) {
            $event->{project} = $target if $event->{project} eq $old;
            $to->{source} = $event->{source} if $event->{project} eq $target;
        }
        link "$dir/city.json", "$dir/city-before-merge-$state->{seq}.json" or die $!;
    });
}

1;
