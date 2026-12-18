/**
 * Evergreen copy shared by the FAQ page, guides, product pages and /llms.txt.
 * Written to answer real searches directly in the first sentence, so Google
 * and AI assistants can quote it. Edit prices here only if the catalogue changes.
 */

export const faqs: { q: string; a: string }[] = [
  {
    q: 'How much does a clip-on ponytail cost in South Africa?',
    a: 'PondoBabe straight clip-on ponytails cost R200 for 26 inch, R250 for 28 inch and R350 for 32 inch. The curly clip-on ponytail costs R380. Premium Double Drawn Brazilian Bouncy ponytails start at R1,200 for 14 inch with 2 bundles.',
  },
  {
    q: 'What is a Double Drawn Brazilian Bouncy ponytail?',
    a: 'It is a premium clip-on ponytail made from double drawn Brazilian hair, which means most short strands are removed so it is just as thick at the ends as at the top. It comes in 14 inch or 16 inch, with 2 bundles for a lighter look or 3 bundles for more volume.',
  },
  {
    q: 'Should I choose 2 bundles or 3 bundles?',
    a: 'Choose 2 bundles for a sleek, lighter ponytail that suits everyday wear. Choose 3 bundles if you want a fuller, more voluminous ponytail for events, photos or a glam look.',
  },
  {
    q: 'How does Paxi delivery work?',
    a: 'Delivery costs R100 to any Paxi point at PEP and Tekkie Town stores across South Africa. Pick your nearest Paxi point at checkout. You get an SMS when your parcel is ready to collect, usually within 3 to 7 working days.',
  },
  {
    q: 'How do I put on a clip-on ponytail?',
    a: 'Gather your hair into a firm bun where you want the ponytail to sit, slide the comb into the base of the bun, wrap the drawstring around it, pull tight and tie. Then wrap the attached strand around the base to hide the clip and pin it in place.',
  },
  {
    q: 'Can I wear a clip-on ponytail on natural 4C hair?',
    a: 'Yes. Stretch or blow out your hair first, lay your edges with gel, and form a firm bun so the comb and drawstring have something secure to grip. Short natural hair can use a small bun or cornrows as the base.',
  },
  {
    q: 'Which ponytail length should I choose?',
    a: 'Worn high, 14 to 16 inch reaches the shoulder blades, 26 inch falls to mid-back, 28 inch reaches the lower back and 32 inch reaches the hips. Pick shorter for everyday and longer for drama.',
  },
  {
    q: 'How can I pay?',
    a: 'Pay online by card, Apple Pay, Google Pay or instant EFT through PayFast, Yoco or Ozow, or with PayPal. You can also order on WhatsApp and pay by EFT.',
  },
  {
    q: 'Can I return a ponytail?',
    a: 'For hygiene reasons, hair can only be returned unopened and unworn within 7 days of collection. Contact us on WhatsApp first and we will help you swap or return it.',
  },
  {
    q: 'How do I care for my ponytail so it lasts?',
    a: 'Detangle gently from the ends up with a wide-tooth comb, wash with sulphate-free shampoo only when needed, air dry, and store it in its bag or on a hanger. Use low heat with a heat protectant if you curl or straighten it.',
  },
]

export const wearSteps = [
  { name: 'Prep your hair', text: 'Brush or stretch your hair and smooth your edges with gel.' },
  { name: 'Make a firm bun', text: 'Tie a tight bun exactly where you want the ponytail to sit, high or low.' },
  { name: 'Insert the comb', text: 'Slide the ponytail comb into the base of the bun, teeth facing down.' },
  { name: 'Tie the drawstring', text: 'Wrap the drawstring around the bun, pull it tight and knot it securely.' },
  { name: 'Wrap and finish', text: 'Wrap the loose strand around the base to hide the clip, pin it, and smooth the top.' },
]

export const lengthGuide = [
  { length: '14 inch', where: 'Shoulder blades', best: 'Bouncy everyday volume' },
  { length: '16 inch', where: 'Upper back', best: 'Bouncy with extra swing' },
  { length: '26 inch', where: 'Mid-back', best: 'Everyday sleek' },
  { length: '28 inch', where: 'Lower back', best: 'The bestseller sweet spot' },
  { length: '32 inch', where: 'Hips', best: 'Full drama for events' },
]
