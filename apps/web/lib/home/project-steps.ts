/**
 * Copy for the home page's "How a project goes" stack (`project-steps.tsx`).
 *
 * Four steps, each a short version of a step already promised on the How we
 * work page (`lib/process/steps.ts`), so nothing here is new or unchecked.
 * The steps the live-preview section already shows (building in the open,
 * every update) are left out, so the page says each thing once.
 */
export interface ProjectStep {
  title: string;
  body: string;
  image: string;
}

export const STEPS_HEADING = 'From your first message to launch day.';

export const PROJECT_STEPS: ProjectStep[] = [
  {
    title: 'Tell us what you need',
    body: 'Send us a message or pick a plan. We talk it through with you and help you choose the right size of project. The scope decides the price, so there are no surprise bills.',
    image: '/home/photos/team.webp',
  },
  {
    title: 'See the design first',
    body: 'You see the pages before we build them. Changing a design is quick, so this is the best time to say what you like and what you do not.',
    image: '/home/photos/app-mockups.webp',
  },
  {
    title: 'Launch on your own domain',
    body: 'When you are happy, we put it live on your domain. We can register the domain in your name or in ours, whichever suits you.',
    image: '/home/photos/analytics-laptop.webp',
  },
  {
    title: 'The code is your choice',
    body: 'After launch the code can move to your own GitHub account, or stay with us while we look after it. It is up to you.',
    image: '/home/photos/dev-typing.webp',
  },
];
