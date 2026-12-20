// Field notes. Each note opens in the reader (src/components/notes/NoteReader.jsx).
// Section shape: { heading, paragraphs: [], list?: [], code?: { lang, content }, aside? }
// Wrap inline code in backticks inside paragraphs, e.g. "the `PendSV` exception".

export const notes = [
  {
    slug: 'freertos-context-switching',
    title: 'Context Switching in FreeRTOS on ARM Cortex-M4',
    date: 'Mar 2026',
    readTime: '8 min read',
    topic: 'Embedded',
    tags: ['Embedded Systems', 'FreeRTOS', 'C'],
    summary:
      'Deep dive into the mechanics of RTOS task scheduling, saving state registers, and hardware abstraction on the Tiva C microcontroller.',
    sections: [
      {
        heading: 'What a "context" actually is',
        paragraphs: [
          'When FreeRTOS switches from one task to another, it has to freeze the first task exactly where it stopped and later resume it as if nothing happened. On a Cortex-M4 that frozen state is just a handful of things: the general-purpose registers `R0`–`R12`, the stack pointer, the link register `LR`, the program counter `PC` and the status register `xPSR`.',
          'The interesting part is who saves what. On exception entry the hardware automatically pushes eight registers — `R0`–`R3`, `R12`, `LR`, `PC` and `xPSR` — onto the current stack. Everything else, `R4`–`R11`, is the kernel\'s job.',
        ],
        aside:
          'On the M4F, if a task has touched the FPU, bit 4 of EXC_RETURN tells the handler that S16–S31 must be saved too. Forget that and floating-point tasks corrupt each other silently.',
      },
      {
        heading: 'Why the switch happens in PendSV',
        paragraphs: [
          'The SysTick interrupt drives the scheduler tick, but it does not switch tasks itself. Instead it pends `PendSV`, an exception configured at the lowest priority. That way the actual switch only runs once every other interrupt has finished — no ISR ever gets its stack swapped out from under it.',
          'Inside the handler the sequence is almost mechanical: save the software-managed registers onto the outgoing task\'s stack, record the new stack top in its task control block, ask the scheduler who runs next, then do the same steps in reverse for the incoming task.',
        ],
        code: {
          lang: 'ARM assembly (simplified)',
          content: `PendSV_Handler:
    mrs     r0, psp             ; stack pointer of the task being suspended
    ldr     r3, =pxCurrentTCB
    ldr     r2, [r3]
    stmdb   r0!, {r4-r11}       ; save what the hardware did not
    str     r0, [r2]            ; remember the new top of stack in the TCB

    ; ... mask interrupts, call vTaskSwitchContext(), unmask ...

    ldr     r1, [r3]            ; pxCurrentTCB now points at the next task
    ldr     r0, [r1]
    ldmia   r0!, {r4-r11}       ; restore its registers
    msr     psp, r0
    bx      lr                  ; exception return pops the rest`,
        },
      },
      {
        heading: 'Interrupt priorities on the Tiva C',
        paragraphs: [
          'Most of my early bugs were not in the switch itself but in priorities. Any ISR that calls a `FromISR` API must run at a priority numerically equal to or greater than `configMAX_SYSCALL_INTERRUPT_PRIORITY`. On Cortex-M a lower number means a higher priority, which makes this rule very easy to get backwards.',
        ],
        list: [
          'Keep ISRs short: capture the data, then hand the work to a task with a task notification.',
          'Turn on `configCHECK_FOR_STACK_OVERFLOW` while developing — an undersized task stack looks like random corruption.',
          'Use `configASSERT` early; it catches priority mistakes before they turn into hard faults.',
        ],
      },
      {
        heading: 'Takeaway',
        paragraphs: [
          'Once you see that a context switch is "push eight registers in hardware, push eight more in software, swap one pointer", the RTOS stops feeling like magic. Most of the real engineering is in the rules around it: priorities, stack sizes and keeping interrupt handlers small.',
        ],
      },
    ],
  },
  {
    slug: 'q-learning-trex-runner',
    title: 'Optimizing Q-Learning for a T-Rex Runner Agent',
    date: 'Nov 2025',
    readTime: '6 min read',
    topic: 'AI',
    tags: ['AI', 'Reinforcement Learning', 'Python'],
    summary:
      'Notes on defining the state space, reward functions, and epsilon-greedy exploration strategies for autonomous gameplay in PyGame.',
    sections: [
      {
        heading: 'Framing the game as a decision problem',
        paragraphs: [
          'Tabular Q-learning only works if the world fits in a table, so the first job was deciding what the agent is allowed to see. Raw pixels were out of the question; instead the custom PyGame environment exposes a few hand-picked features.',
        ],
        list: [
          'Distance to the next obstacle, split into bins.',
          'The obstacle\'s type and height — a low cactus and a flying bird need different answers.',
          'The current game speed, also binned, because the same distance means less time as the game accelerates.',
          'Whether the dino is already in the air.',
        ],
        aside:
          'Coarse bins learn fast but blur important situations together; fine bins are precise but each one is visited rarely. The discretisation ends up being the most important hyperparameter.',
      },
      {
        heading: 'The update rule',
        paragraphs: [
          'The agent has three actions — run, jump and duck. After every step it nudges its estimate for the action it took toward the reward it got plus the best value it expects from the next state.',
        ],
        code: {
          lang: 'python',
          content: `def update(Q, state, action, reward, next_state, alpha=0.1, gamma=0.95):
    best_next = max(Q[next_state].values())
    target = reward + gamma * best_next
    Q[state][action] += alpha * (target - Q[state][action])`,
        },
      },
      {
        heading: 'Exploration that fades out',
        paragraphs: [
          'With epsilon-greedy the agent picks a random action with probability ε and its best-known action otherwise. Starting with a high ε lets it stumble into jumps that work; decaying ε after each episode lets it settle on them. Keeping a small floor stops it from freezing a bad habit forever.',
        ],
        code: {
          lang: 'python',
          content: `epsilon = max(EPS_MIN, epsilon * EPS_DECAY)

if random.random() < epsilon:
    action = random.choice(ACTIONS)
else:
    action = max(Q[state], key=Q[state].get)`,
        },
      },
      {
        heading: 'Rewards shape behaviour',
        paragraphs: [
          'The reward is deliberately simple: a small positive reward for every frame survived and a large penalty on collision. Every time I added a "clever" extra reward, the agent found a way to farm it instead of playing well — a good reminder that the agent optimises exactly what you write, not what you meant.',
          'The natural next step is replacing the table with a small neural network (a DQN), so the state no longer has to be binned by hand.',
        ],
      },
    ],
  },
  {
    slug: 'scrum-university-management-system',
    title: 'Architecting a University Management System with Scrum',
    date: 'Nov 2025',
    readTime: '5 min read',
    topic: 'Process',
    tags: ['Agile', 'Scrum', 'Software Engineering'],
    summary:
      'How we organized our Agile Software Engineering project using a product backlog, sprint planning, and daily standups to deliver a scalable UMS.',
    sections: [
      {
        heading: 'Everything starts in the backlog',
        paragraphs: [
          'A university management system touches students, instructors and administrators, so the scope grows quickly. We kept it under control by writing every feature as a user story with acceptance criteria before anyone wrote code.',
        ],
        code: {
          lang: 'user story',
          content: `As a student,
I want to register for courses in the current term,
so that I can build my schedule without visiting the registrar.

Acceptance criteria
- Only courses open for the current term are listed
- Prerequisites are checked before registration is confirmed
- A full course shows its waitlist instead of a register button`,
        },
      },
      {
        heading: 'The sprint rhythm',
        paragraphs: [
          'Each sprint followed the same loop, and the predictability was the point: everyone always knew what the next meeting was for.',
        ],
        list: [
          'Sprint planning — pull the highest-value stories that fit the sprint and split anything too big.',
          'Daily stand-up — what I did, what I\'ll do, what is blocking me. Fifteen minutes, no problem-solving.',
          'Sprint review — demo working software, not slides.',
          'Retrospective — one thing to keep, one thing to change next sprint.',
        ],
      },
      {
        heading: 'A shared definition of done',
        paragraphs: [
          'The single most useful artefact was a short "definition of done": code reviewed, tests passing, merged into the main branch and demoable. Without it, "done" meant something different to each person and features quietly piled up as half-finished work.',
        ],
        aside:
          'Small stories that can actually be finished inside a sprint matter more than estimating big ones precisely.',
      },
      {
        heading: 'What carried over',
        paragraphs: [
          'Scrum did not make the architecture decisions for us, but it made them visible. Splitting the system along user roles kept stories independent, and reviewing working increments every sprint exposed integration problems while they were still cheap to fix.',
        ],
      },
    ],
  },
];
