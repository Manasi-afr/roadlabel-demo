# roadlabel

**A tool that looks at photos of Indian roads, marks what it sees, and asks a person when it is not sure.**

### [See it and try it here](https://manasi-afr.github.io/roadlabel-demo/)

It opens on a phone or a laptop. You can see real results, including clear mistakes, and [try it on your own road photo](https://manasi-afr.github.io/roadlabel-demo/try/). Your photo stays on your device.

## My goal

I want to help make trucks that can one day drive themselves on Indian highways.

Before that can happen, a computer has to understand Indian roads: autorickshaws, cows, crowded motorcycles, people walking across the highway. It learns this from a huge number of photos where everything on the road has already been marked. Marking them by hand is slow and tiring work.

So this is my first step: a tool that does part of the marking by itself, and is honest about what it does not know.

## What it can do

You give it a road photo. It draws a box around each thing it finds and names it: car, truck, bus, motorcycle, rider, person, bicycle, autorickshaw, animal, traffic sign and more.

- **Green box:** it is sure.
- **Orange box:** it is not sure, so a person should check.

The marked photos can then be used to teach other computers about Indian roads.

## How is this different from a ready-made AI model?

| A ready-made AI model | This tool |
|---|---|
| The one I started from had no name for an autorickshaw. | It learned from about 29,000 photos of Indian roads, so it knows autorickshaws. |
| It gives you its answers, and you have to work out which ones to trust. | It separates what it is sure of from what a person should check. |
| It could be left alone with about **10 out of 100** things on the road. | It can be left alone with about **40 out of 100**. |

"Left alone" means that about 95 out of 100 of the answers it is sure of are right. I tested both in the same way, on about 6,000 photos that they did not learn from.

Other companies also make tools for marking photos, and theirs do much more. Mine is small, made for Indian roads, and open about its mistakes.

## What it cannot do yet

- **It still needs people.** About 60 out of 100 things are left for a person.
- **It misses things.** About 1 in 3 get no box at all. Small, far-away things are missed most often.
- **It is sometimes sure and wrong.** It once called a cow a person.
- **I have not shown that it saves time.** My first small test could not tell.
- **It has not been tested on night photos, rain or tractors.**

## Where this could go next

**This part is a plan. I have not built or tested it.**

Today the tool only knows roads. But the way it works is not only for roads: learn from some marked photos, mark new ones, say when it is not sure, and let a person check those.

Many machines that move and work in the real world need marked photos too. With new photos and new training, the same method could be tried for:

- robots in warehouses and factories
- farm machines
- drones

For each one, people would first have to mark some photos by hand, and I would have to test it again from the start. Marked photos are also only one part of what such machines need to learn.

## Please note

- This tool only marks photos. It must never be used to drive a vehicle, and it does not prove that anything is safe.
- This is a personal research project. It is not for sale.
- The road photos come from the [Indian Driving Dataset, IIIT Hyderabad](https://idd.insaan.iiit.ac.in). They are for non-commercial use only. Please get them from there, not from here.
- You are welcome to use the page. Please do not copy or reuse the model behind it. It learned from those photos, so it is for non-commercial use only too.
- Faces and number plates are hidden. If you see one that is not, please [tell me here](https://github.com/Manasi-afr/roadlabel-demo/issues) and I will remove it.
- Built with AI help. [Credits and licences](try/NOTICES.txt).
