"""Create static website archives and their deployment checksums."""
import gzip
import hashlib
import tarfile
import zipfile

from build import OUTPUT, ROOT, render


def main():
    site = ROOT / "site"
    for entry in ("index.html", "play/index.html", "help/index.html"):
        if not (site / entry).is_file():
            raise SystemExit(f"Missing web entry point {entry}")
    if OUTPUT.read_bytes() != render():
        raise SystemExit("Run python build.py to update the published game.")

    destination = ROOT / "artifacts"
    destination.mkdir(exist_ok=True)
    sources = []
    for source in sorted(site.rglob("*"), key=lambda path: path.relative_to(site).as_posix()):
        name = source.relative_to(site).as_posix()
        if source.is_symlink():
            raise ValueError(f"Unexpected symbolic link {name}")
        if source.is_file():
            sources.append((name, source))

    archive = destination / "hearth-three-nights-site.tar.gz"
    with archive.open("wb") as output:
        with gzip.GzipFile(filename="", mode="wb", fileobj=output, mtime=0) as gz:
            with tarfile.open(fileobj=gz, mode="w", format=tarfile.USTAR_FORMAT) as bundle:
                for name, source in sources:
                    member = tarfile.TarInfo(name)
                    member.size = source.stat().st_size
                    member.mode = 0o644
                    with source.open("rb") as content:
                        bundle.addfile(member, content)
    write_checksum(archive)

    archive = destination / "hearth-three-nights-site.zip"
    with zipfile.ZipFile(archive, mode="w") as bundle:
        for name, source in sources:
            member = zipfile.ZipInfo(name)
            member.create_system = 3
            member.external_attr = 0o100644 << 16
            bundle.writestr(member, source.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
    write_checksum(archive)


def write_checksum(archive):
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    checksum = archive.with_suffix(archive.suffix + ".sha256")
    checksum.write_bytes(f"{digest}  {archive.name}\n".encode("ascii"))
    print(f"{digest}  {archive.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
