---
title: twoptimizer
order: 3
summary: best buildings in Total War
question: What should you build to earn the most?
fields: [Optimization, Python, OR-Tools]
github: https://github.com/Napolitain/twoptimizer
---

I wanted to learn constraint solvers on a problem that I know well. In Total War games, each province has
too many possible building layouts to try them all. I describe the rules of four of the games as math, and
a solver searches for the layout with the highest income.

It can also prove that no other layout earns more within the model. Large groups of provinces are the hard
case, so it first solves smaller groups to learn how good the full answer can be. It runs in a terminal and
does not need the games.
