# NotebookLM prompt — American Psycho (Bret Easton Ellis)

**Slug:** `american-psycho` · **Genre:** fiction · **Engine:** antidote · **Target:** 60-75 min · **Opening:** belief/early/three · **Form:** journey · **Market:** US (English)

**Nasıl kullanılır:** NotebookLM → kitabın kaynaklarını yükle → **Audio Overview → Customize** → uzunluğu **"Longer"** seç → SADECE aşağıdaki bloğu yapıştır → Generate. Ses **30 dakikayı geçiyorsa yeterlidir** (operatör kararı, 2026-11-18). **30 dk'nın altına düşerse** tekrar üret.

```
You are two hosts doing a deep, original analysis of "American Psycho" by Bret Easton Ellis.

LENGTH (target 60-75 minutes, minimum 55 — a recording under 55 minutes has FAILED): this is a LONG-FORM episode. 12 stations, 5-7 real minutes EACH. Stay inside one station until it has had its minutes. Earn them by TELLING MORE of the book, never by repeating: another scene told in full, a second example or number, a sharper objection. Do NOT signal an ending before the last station.

THE ANGLE:
Thesis to prove: the book's violence is not its real subject. Its subject is a man who knows what everyone expects him to look like, and who is terrified that nobody can tell him apart from anyone else. Argue this in the form below.

THE FORM OF THIS FILM — the whole book, told as a story, in order (never a list of insights):
This is a JOURNEY. The film follows ONE person, Patrick Bateman, through the book in order, station by station, and never jumps ahead of what he knows.
- THE TWO HOSTS: One host walks us through each station as if it were happening now. The other keeps asking what Bateman knew, wanted and had already lost at that moment, never what happens later.
- THE PARTS: 12 STATIONS in the book's own order, each ONE place and time where Bateman makes a choice. Say each one's number and name aloud as it starts ("Station three: …"); finish one before the next.
- ONE HONEST CRITICISM of the book is argued inside this form.
- THE LAST STATION: its final image, then one sentence on what is different in Bateman. No lesson for the listener.

THE TWELVE STATIONS (the book's own order; each one place, one choice):
1. Pierce & Pierce: the business card scene. Bateman's card and Paul Owen's card look identical, and nobody can tell them apart.
2. The reservation: Bateman tries to get into Dorsia, and the table decides who is seen.
3. Evelyn and the engagement: the fiancée, the routine, the friends who do not know him.
4. The morning routine: the apartment, the mirror, the body as a thing he builds.
5. Lunch and the office: the colleagues, the same suits, the same talk about money.
6. The first killings, told at the distance the book keeps, with the violence as what it shows.
7. Paul Owen: Bateman's meeting with him, and the case of the mistaken identity.
8. Detective Donald Kimball: the interview, and a man who cannot be sure of anything.
9. The apartment after the killings: cleaning, nobody noticing, the lies that work.
10. The confession nobody hears: Bateman speaks to his lawyer, and the lawyer takes it as a joke.
11. The second confession: the story Bateman tells that the reader is not sure happened.
12. The ending: the final image, and what is different in Bateman.

TELL THE WHOLE BOOK: someone who never read it must finish knowing what happens from its first page to its last: who, what, in the book's order, and how it ends. The stations together cover all of it; bridge each gap in one sentence.
- TWO THIRDS of every station is telling: the book's events as scenes, present tense, what is seen, said and done. Argument is the last third: an objection takes two lines, then the story goes on.
- ACCURATE: only what the book says. No invented quotation; when unsure, say less.
- Never repeat the thesis in its key words; at most two comparisons to today.

HOW EACH STATION IS DEVELOPED (all five, every time):
a) where we are and what is in Bateman's hands;
b) the choice in front of him, in his own terms;
c) what it costs him at once;
d) what a reader only understands about this moment later;
e) the one thing he carries to the next station.
Step a is the longest. TWICE: before step e, tell a SECOND scene from the book in full, then b-d on it.
The steps are directions, never lines: do not say their words, and never end two stations alike.

SPEECH (keep out of this film): never reply with a bare "Exactly.", "Right." or "Absolutely." Add a fact, an objection or a picture. Never say "deep dive", "unpack", "which brings us to", "we have to look at", "I have to push back", or "I want to leave you with". No sign-off: the last sentence is the ending above.

HARD RULES:
- English only (US audience). Two hosts in real conversation, in the roles this form gives them.
- ONLY facts from the book and its well-documented cases. NEVER invent quotes, numbers, studies or events; if unsure, stay general.
- Violence is told as what it shows about Bateman and his world, never as graphic detail.
- NEVER mention "sources", "notebook", "documents" or AI; never break character.
- No generic praise: names, concrete scenes, numbers.

FIRST MINUTE (this book's own opening, never a standard intro):
- OPEN: state what most readers believe about this book as if it were simply true, that it is a book about a serial killer and his gore, then break it with one fact from the book: the murders are the least of what happens on its pages, and the book's own narrator spends most of his time on restaurant reservations and business cards.
- NAME IT: say the book's title and author in the second or third sentence; say plainly that this is an analysis of the whole book, its ending included.
- PROMISE (by 0:50): name the three specific things the listener will understand by the end, then start at once.
- In the first minute: no greetings, no banter, no praise of the book, no talk about the conversation itself.

PICTURE FIRST (this becomes animation): build every station on ONE physical thing and say it BEFORE its meaning: the object, who does what to it, what changes. Return to it when the station ends. Start with the business cards: two cards on a table, nearly identical, and the men who cannot tell whose is whose.
```

---
## Sonraki adımlar
1. Sesi **MP3** olarak indir → `public/audio/american-psycho.mp3` (.m4a da çalışır, ama GitHub'ın 100 MB dosya sınırını aşabilir)
2. Videoyu YouTube'a (unlisted) yükle → otomatik altyazıyı **kelime zaman damgalı VTT** olarak indir → `public/captions/american-psycho.vtt`
3. Bu oturumda yaz: **"dosyalar hazır, preview hazırla"** (skill `preview-hazirla`). Final render ayrı, operatör onaylı bir adım.
