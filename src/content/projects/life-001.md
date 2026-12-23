---
title: LIFE 001 - Artificial Life Simulation
summary: A world where digital organisms evolve
description: A small 3D world where digital organisms eat, move, breed and die by simple
  rules. Nobody scripts their behaviour and no AI controls them. Traits spread because
  the organisms that carry them leave more young.
date: '2026-11-07'
status: in-progress
category: Research
thumbnail: /images/projects/life001.webp
techStack:
- Python
- NumPy
- FastAPI
- WebSockets
- React
- TypeScript
- Three.js
- Docker
tags:
- artificial-life
- simulation
- evolution
- research
featured: true
---

LIFE 001 asks a simple question: if you only write the rules of a world, what evolves in it?

It is not a game with scripted characters, and there is no machine learning in it. I set up the environment and the biology, then watch what happens over generations.

## How it works

The world is a cube of 13,824 cells with 300 patches of food. It starts with 60 organisms that have random genes. On every tick, each organism:

1. steps towards the richest food next to it
2. eats, and turns the food into energy
3. splits its energy with a child, if it has enough and there is a free cell beside it
4. pays the energy cost of staying alive, and dies if it reaches zero

A child inherits six traits with small random changes: digestion, urge to breed, mutation, hardiness, stride and reserves. Traits come with trade-offs. A hardy organism burns energy slowly, for example, but needs more of it before it can breed.

## What I have seen so far

I ran eight worlds with different random seeds for 3,000 ticks each, at three speeds of food regrowth. These are averages across the eight worlds, on a scale from 0 to 1:

| Food regrowth | Digestion | Hardiness |
|---|---|---|
| At the start | 0.52 | 0.53 |
| Slow (1% per tick) | 0.90 | 0.76 |
| Normal (3% per tick) | 0.91 | 0.69 |
| Fast (10% per tick) | 0.91 | 0.56 |

Better digestion won everywhere. Hardiness rose most where food was scarce and barely moved where it was plentiful. Nothing in the code tells organisms to become hardier when food runs short.

Eight short runs are a small sample, and individual worlds varied a lot, so I treat this as an early result.

## How it is built

- **Engine:** pure Python and NumPy, kept separate from the web code. Runs are seeded, so the same seed gives the same world.
- **Server:** FastAPI streams the world to viewers over WebSockets. The public version is read-only.
- **Viewer:** React and Three.js. Pick any organism to see its traits and living relatives.

## Next

- Track family lines and genetic diversity over time
- Tune the trade-offs between traits
- Add competition, then predators and prey
