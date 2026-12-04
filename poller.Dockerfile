# The poller's image: one release's single file for Linux on x64, on a slim
# image, and nothing else. The release workflow builds it with the file it
# has just built and checked in build/, and pushes it to GitHub's container
# registry. It runs outside any checkout, so the file runs itself, and
# unpacks its own files into its user's cache.
FROM debian:bookworm-slim
LABEL org.opencontainers.image.source="https://github.com/lunamill-ai/lunamill"
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --create-home --home-dir /home/lunamill lunamill
COPY --chmod=755 build/lunamill-linux-x64 /usr/local/bin/lunamill
USER lunamill
WORKDIR /home/lunamill
CMD ["lunamill", "poller"]
