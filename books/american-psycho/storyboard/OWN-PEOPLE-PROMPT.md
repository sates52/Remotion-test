# Who is this? — american-psycho (told v3)

Give ONE picture to ONE fresh agent (model: sonnet) that has seen neither entities.json, the key file nor the book:

You are a blind rater. Read exactly one image: C:\Users\savas\Cursor\Remotion\wt-book-american-psycho\books\american-psycho\storyboard\own-people/NN.png. It shows one person from an animated explainer, alone. In 2-6 words, who is this — what a stranger would call them from what they SEE (their dress, hair, hat, beard, glasses, age, what they hold): e.g. "old man with a cane". Do not guess a name or a story, do not open any other file. Reply with ONLY those words.

Collect the answers in C:\Users\savas\Cursor\Remotion\wt-book-american-psycho\books\american-psycho\storyboard\own-people.answers.json as { "1": "<words>", "2": "<words>", … } (pictures 01 … 06), then:
  node scripts/cast-sheet.js --slug=american-psycho --judge=C:\Users\savas\Cursor\Remotion\wt-book-american-psycho\books\american-psycho\storyboard\own-people.answers.json
A person read as something else gets a clearer signature in entities.json (look / holds / carries) and the sheet is made again — a told beat that puts them on stage is refused at merge. Never add the misreading to "reads".
