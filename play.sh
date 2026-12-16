#!/bin/sh
exec /usr/bin/perl -x "$0" "$@"

#!/usr/bin/perl
use strict;
use warnings;
use Fcntl qw(O_CREAT O_NOFOLLOW O_RDWR LOCK_EX SEEK_SET);
use File::Spec;
use FindBin qw($RealBin);
use JSON::PP qw(decode_json);
use Time::HiRes qw(clock_gettime CLOCK_MONOTONIC);

my %build_samples = (
    add    => 'build-add.wav',
    modify => 'build-modify.wav',
    remove => 'build-remove.wav',
);
my ($event, $operation) = @ARGV;
die "Użycie: $0 start | build [add|modify|remove] | tool-pre | tool-post | attention | complete\n"
    unless defined($event) && $event =~ /\A(?:start|build|tool-pre|tool-post|attention|complete)\z/
    && (@ARGV == 1 || (@ARGV == 2 && $event eq 'build' && exists $build_samples{$operation}));

open my $file, '<:raw', "$RealBin/config.json" or die "config.json: $!\n";
my $config = do { local $/; decode_json(<$file>) };
close $file;
die "config.json: oczekiwano obiektu JSON\n" unless ref($config) eq 'HASH';
# First launch creates this private directory. A broken display or state
# file must never silence the existing audio hooks.
my $city = "$ENV{HOME}/.audio-foley/megabase";
if ($config->{megabase} && -d $city && -o $city && !-l $city) {
    eval {
        require "$RealBin/megabase/Recorder.pm";
        Recorder::record($city, $event, $config->{megabaseRoots});
    };
}
exit 0 if $config->{muted};

my $volume = $config->{volumePercent} // '';
die "config.json: volumePercent musi być liczbą całkowitą od 0 do 100\n"
    unless $volume =~ /\A[0-9]+\z/ && $volume <= 100;
exit 0 if $volume == 0;

my $enabled = $config->{enabledEvents};
die "config.json: enabledEvents musi być tablicą zdarzeń\n" unless ref($enabled) eq 'ARRAY';
exit 0 unless grep { defined($_) && $_ eq $event } @$enabled;

my %tool_samples = (
    'tool-pre'  => 'build-01.wav',
    'tool-post' => 'build-02.wav',
);
my $sample = $tool_samples{$event} // "$event.wav";
if (defined $config->{soundOverride}) {
    $sample = $config->{soundOverride};
    die "config.json: soundOverride musi być nazwą pliku WAV\n"
        unless !ref($sample) && $sample =~ /\A[A-Za-z0-9][A-Za-z0-9_-]*\.wav\z/;
} elsif (defined $operation) {
    $sample = $build_samples{$operation};
} elsif ($event eq 'build') {
    my $variants = $config->{buildVariants};
    die "config.json: buildVariants musi zawierać nazwy typu build-01.wav\n"
        unless ref($variants) eq 'ARRAY' && @$variants
        && !grep { !defined($_) || $_ !~ /\Abuild-[0-9]{2}\.wav\z/ } @$variants;
    $sample = $variants->[int rand @$variants];
}

my $sound = "$RealBin/sounds/$sample";
die "Brak pliku dźwiękowego $sound\n" unless -f $sound && -r $sound;

if ($event eq 'build') {
    my $cooldown = $config->{buildCooldownMs} // '';
    die "config.json: buildCooldownMs musi być nieujemną liczbą całkowitą\n"
        unless $cooldown =~ /\A[0-9]+\z/;
    reserve_build($cooldown) if $cooldown;
}

exec '/usr/bin/afplay', '-v', sprintf('%.2f', $volume / 100), $sound;
die "afplay: $!\n";

sub reserve_build {
    my ($cooldown_ms) = @_;
    my $uid = $<;
    my $path = File::Spec->catfile(File::Spec->tmpdir, "agent-foley-$uid-last-build");
    sysopen my $state, $path, O_RDWR | O_CREAT | O_NOFOLLOW, 0600 or die "$path: $!\n";
    die "$path: nieprawidłowy plik stanu\n" unless -f $state && -o $state;

    # Keep the timestamp check and update atomic across Codex sessions.
    flock($state, LOCK_EX) or die "$path: $!\n";

    my $now = clock_gettime(CLOCK_MONOTONIC);
    my $last = <$state> // '';
    if ($last =~ /\A[0-9]+(?:\.[0-9]+)?\n?\z/) {
        my $elapsed = $now - $last;
        exit 0 if $elapsed >= 0 && $elapsed * 1000 < $cooldown_ms;
    }

    seek($state, 0, SEEK_SET) && truncate($state, 0)
        && print({$state} "$now\n") && close($state)
        or die "$path: $!\n";
}
