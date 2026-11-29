#!/bin/sh
set -eu

until curl -fsS http://127.0.0.1:11434/api/tags >/dev/null; do
  sleep 2
done

model=$(printf '%s' "${MODEL_ID:-qwen2.5:1.5b}" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
ollama pull "$model"
exec sleep infinity
