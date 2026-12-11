#!/usr/bin/perl
use strict;
use warnings;
use FindBin qw($RealBin);
use JSON::PP qw(decode_json);

my $input = do { local $/; <STDIN> };
my $payload = eval { decode_json($input // '') };
exit 0 unless ref($payload) eq 'HASH';

my %sounds = (
    UserPromptSubmit  => 'start',
    PostToolUse       => 'build',
    PermissionRequest => 'attention',
    Stop              => 'complete',
);
my $sound = $sounds{$payload->{hook_event_name} // ''};
exit 0 unless defined $sound;

if ($sound eq 'build') {
    exit 0 unless ($payload->{tool_name} // '') eq 'apply_patch';
    my $response = $payload->{tool_response} // '';
    exit 0 unless !ref($response)
        && $response =~ /^Success\. Updated the following files:\r?$/m
        && $response =~ /^[AM] /m;
}

# Stop expects JSON. The hook reports no decision or context to Codex.
print "{}\n" if $sound eq 'complete';
open STDOUT, '>', '/dev/null' or exit 0;
system "$RealBin/play.sh", $sound;
exit 0;
