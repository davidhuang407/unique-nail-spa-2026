import type { Review } from '@/type'

// Real customer reviews only. To add one, append an object to this array.
// Required: name, text. Optional: rating (1-5), source (e.g. "Google"), date (e.g. "2024-05").
export const reviews: Review[] = [
  {
    name: 'Dana R',
    text: "I left the salon not ten minutes ago and had to come on here and leave a review. They did such an amazing job making my nails more beautiful than the inspiration picture I had shown them. They made sure that everything was perfect even if that meant staying until close. They were so kind and meticulous with their work. I highly recommend this salon. This may have just become my usual spot.",
  },
  {
    name: 'Jennifer H',
    text: "Been here a few times and I'm always happy with my nails and they last. Cindy is amazing I have 2 fingers that are damaged from a dog bite and many people have a hard time working on them she does a wonderful job and without judgement of the deformity. They speak very good English and understand what I'm saying and asking for definitely recommend",
  },
  {
    name: 'Daniela R',
    text: "New to the area and decided to give this place a try. I did the SNS , they did such a nice job. Exactly what I wanted. The people are friendly and if you made an appointment they’re spot on and no waiting   Very clean place too. Definitely will be back.",
  },
  {
    name: 'Tina A',
    text: 'FANTASTIC NAIL SPOT! I get long nails uv gel and I spent months trying to find a spot. They never break and they always come out perfect. 10/10 recommend. Also tons of colors!!! Even the new pearl chrome hailey Bieber nails',
  },
]

// One short verbatim excerpt from a review above, shown beside call buttons. Delete to hide it.
export const proofQuote = { text: 'They never break and they always come out perfect.', name: 'Tina A' }
