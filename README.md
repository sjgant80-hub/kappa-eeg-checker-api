# κ-EEG Checker API

HTTP proxy over the [κ-EEG Checker SDK](https://github.com/sjgant80-hub/kappa-eeg-checker-sdk). Language-agnostic access to EDF/BDF/CSV/JSON parsing, sample entropy, multiscale entropy, and κ-band session analysis.

## Run

### Docker

```bash
docker compose up -d
curl http://localhost:8080/health
```

### npm

```bash
npx @ai-native-solutions/kappa-eeg-checker-api
# → κ-EEG Checker API · http://0.0.0.0:8080
```

## Endpoints

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/health` | — | `{ ok: true, tool, version }` |
| GET | `/bands` | — | κ-bands + PHI + KAPPA + spine |
| POST | `/parse` | `{ format: "edf"\|"bdf"\|"csv"\|"json", data }` | parsed signal (labels, channels, sampleRate) |
| POST | `/entropy` | `{ series, m?, r? }` | `{ entropy, m, r }` |
| POST | `/multiscale` | `{ series, m?, rFrac?, scales? }` | `{ curve, scales, r, std }` |
| POST | `/analyze` | `{ channels, ... }` or `{ sessions: [...] }` | session result **or** full report |

For binary formats (EDF/BDF) the `data` field is base64-encoded bytes. CSV/JSON is raw text.

## Example

```bash
curl -X POST http://localhost:8080/multiscale \
  -H "Content-Type: application/json" \
  -d '{"series": [0.1, 0.2, 0.15, 0.3, 0.25, 0.4, ...], "m": 2, "rFrac": 0.15, "scales": 20}'
```

```bash
curl -X POST http://localhost:8080/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "sessions": [
      { "label": "resting",  "channels": [[...]], "sampleRate": [256] },
      { "label": "focused",  "channels": [[...]], "sampleRate": [256] }
    ],
    "m": 2, "rFrac": 0.15, "maxTau": 20, "channelSelect": "mean"
  }'
```

Response includes aggregate verdict (`κ SUPPORTED` / `NEAR-MISS` / `REJECTED`), Δκ, per-session mean entropy, and per-scale band matches.

## Companion

- **SDK**: [`kappa-eeg-checker-sdk`](https://github.com/sjgant80-hub/kappa-eeg-checker-sdk)
- **MCP**: [`kappa-eeg-checker-mcp`](https://github.com/sjgant80-hub/kappa-eeg-checker-mcp)
- **App**: [`kappa-eeg-checker`](https://github.com/sjgant80-hub/kappa-eeg-checker)

## License

MIT · AI-Native Solutions · ◊·κ=1
