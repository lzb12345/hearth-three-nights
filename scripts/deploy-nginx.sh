#!/usr/bin/env bash
set -euo pipefail

fail() { printf '%s\n' "$*" >&2; exit 1; }

[[ $# -eq 3 ]] || fail 'Usage: sudo bash deploy-nginx.sh <site.tar.gz> <release-id> <sha256>'
[[ $EUID -eq 0 ]] || fail 'Run as root on the dedicated deployment host.'
archive=$1
release=$2
expected=$3
[[ -f $archive && -r $archive ]] || fail 'Cannot read the release archive.'
[[ $release =~ ^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$ ]] || fail 'Invalid release ID.'
[[ $expected =~ ^[A-Fa-f0-9]{64}$ ]] || fail 'Invalid expected SHA-256.'
expected=${expected,,}

site=/var/www/hearth
destination=$site/releases/$release
install -d -o root -g root -m 0755 "$site" "$site/releases"
exec 9>"$site/.deploy.lock"
flock 9
[[ ! -e $destination && ! -L $destination ]] || fail 'Release ID already exists.'
[[ ! -e $site/current || -L $site/current ]] || fail 'current must be a symbolic link.'

staging=$(mktemp -d "$site/.stage-$release.XXXXXXXX")
trap 'rm -rf -- "$staging"' EXIT
install -m 0600 -- "$archive" "$staging/site.tar.gz"
read -r actual _ < <(sha256sum < "$staging/site.tar.gz")
[[ $expected == "$actual" ]] || fail 'Release archive failed the SHA-256 check.'

mkdir -m 0755 "$staging/site"
python3 - "$staging/site.tar.gz" "$staging/site" <<'PY'
import sys
import tarfile

with tarfile.open(sys.argv[1], "r:gz") as archive:
    members = archive.getmembers()
    if any(not (entry.isfile() or entry.isdir()) for entry in members):
        raise SystemExit("The archive must contain only regular files and directories.")
    archive.extractall(sys.argv[2], members=members, filter="data")
PY

for page in index.html play/index.html help/index.html; do
    [[ -s $staging/site/$page ]] || fail "Missing website page: $page"
done
find "$staging/site" -type d -exec chmod 0755 {} +
find "$staging/site" -type f -exec chmod 0644 {} +
previous=$(readlink "$site/current" || true)
ln -s "$destination" "$staging/current"
mv -T -- "$staging/site" "$destination"
mv -Tf -- "$staging/current" "$site/current"
printf 'Active release: %s\nPrevious: %s\nArchive SHA-256: %s\n' "$destination" "${previous:-none}" "$actual"
