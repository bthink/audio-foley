package Recorder;

use strict;
use warnings;
use Digest::SHA qw(sha256_hex);
use Encode qw(encode_utf8);
use Fcntl qw(O_CREAT O_NOFOLLOW O_RDWR LOCK_EX);
use File::Temp qw(tempfile);
use JSON::PP qw(decode_json encode_json);
use Time::HiRes qw(time);

sub record {
    my ($dir, $kind) = @_;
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
    my ($name) = $cwd =~ m{([^/]+)$};
    return unless defined $name;
    my $id = substr(sha256_hex(encode_utf8($cwd)), 0, 16);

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

    my ($out, $tmp) = tempfile('snapshot-XXXXXX', DIR => $dir, UNLINK => 1);
    print {$out} encode_json($state) or die $!;
    close $out or die $!;
    rename $tmp, $path or die $!;
}

1;
