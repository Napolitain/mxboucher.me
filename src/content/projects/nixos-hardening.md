---
title: NixOS hardening
order: 4
summary: security of my own computers
question: What can a program do once it is broken into?
fields: [Linux security, AppArmor, Nix]
github: private
---

I run my Linux computers on NixOS, where a set of files describes the whole system. I use it to limit what
programs can do, so that a flaw in a video player or a PDF reader exposes as little as possible.

The main limit is AppArmor. I attach it to the program itself and not to the command that starts it,
because a protection that depends on how a program is started is easy to miss. Where it removes something
more, I add filters for system calls, fewer privileges and a smaller view of the system.

I write policies from a record of what a program really does. To trust one, I attack it in a virtual
machine: the attack has to work without the policy and fail with it. The configuration is private, but I
plan to publish the method and the tools.
