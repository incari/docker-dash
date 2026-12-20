/**
 * dockerode returns container logs in Docker's multiplexed stream format:
 * each frame is an 8-byte header (stream id byte, three zero bytes, then a
 * big-endian uint32 payload length) followed by the payload. Browsers
 * cannot render that, so it is stripped here, on the server.
 *
 * Anything that does not parse as well-formed frames (a single stray
 * header, a truncated tail) is returned as plain UTF-8 rather than losing
 * the whole log to a strict parser.
 */
export function stripDockerLogHeaders(input: Buffer): string {
  if (input.length < 8) return input.toString("utf8");

  const chunks: Buffer[] = [];
  let offset = 0;
  while (offset < input.length) {
    if (offset + 8 > input.length) return input.toString("utf8");
    const stream = input[offset];
    const size = input.readUInt32BE(offset + 4);
    if (stream > 2 || offset + 8 + size > input.length) {
      return input.toString("utf8");
    }
    chunks.push(input.subarray(offset + 8, offset + 8 + size));
    offset += 8 + size;
  }
  return Buffer.concat(chunks).toString("utf8");
}
