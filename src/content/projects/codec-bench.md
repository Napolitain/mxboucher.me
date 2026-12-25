---
title: codec-bench
order: 2
summary: Compares video encoders by quality, bitrate and speed.
question: Which video encoder gives the most quality per bit?
fields: [Video compression, Benchmarking, Python]
links:
    - { label: Compare the encoders, url: 'https://napolitain.github.io/codec-bench/' }
    - { label: Source, url: 'https://github.com/Napolitain/codec-bench' }
---

Hardware and software encoders compress the same lossless clips, and every result can be reproduced.
Quality is measured with VMAF, SSIM and PSNR at the bitrate each encoder really produced, frame by frame.
