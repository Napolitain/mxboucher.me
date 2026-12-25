---
title: codec-bench
order: 2
summary: video encoder comparison
question: Which video encoder gives the most quality per bit?
fields: [Python, FFmpeg, Video compression]
github: https://github.com/Napolitain/codec-bench
website: https://codec-bench.mxboucher.me/
---

I compare software and hardware video encoders for H.264, H.265 and AV1. They all compress the same
lossless clips, and I measure quality, speed and the bitrate each one really produced.

The hard part is making the comparison fair. Before each full run, the tool checks that a perfect copy gets
a perfect score on every frame. Every published point keeps its settings and the hashes of its files, so
anyone can run it again or send results from their own machine.
