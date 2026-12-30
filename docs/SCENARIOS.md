# Scenario content

Put this into scenarios.json. Each item needs: id, level, lesson, unit_title, cefr, place,
title, setting, character, goal, register_note, opening_line, hints (3), warmup (2 questions
with options, answer, why), max_turns, objectives (3), phrases (function + phrase),
vocabulary (word + meaning), model_dialogue (character/learner turns), tips (2),
review_checklist (4 items). Shuffle warm-up options in the browser.

Lessons are grouped into **units**: `level` is the unit number (1-4), `lesson` is the
position inside the unit (1-4). The four original lessons are house 1 in each unit.

## Unit 1: Everyday requests (A2)

### 1.1 cafe-order (A2, 4 turns)
- Character: friendly server. Setting: a busy cafe.
- Goal: order food and a drink and ask the price.
- Register: polite and casual-friendly; "I want" sounds direct.
- Opening: "Hi there! What can I get for you today?"
- Hints: "Could I have ...?", "How much is that?", "No, that's all, thanks."
- Warm-up: (a) Best way to order: **"Could I have a coffee, please?"** / "Give me coffee." /
  "I demand a coffee." (b) You didn't hear the price: **"Sorry, could you say that again?"** /
  "What?" / "Repeat."

### 1.2 directions (A2, 4 turns)
- Character: helpful passer-by who is walking their dog. Setting: a busy street near the
  train station.
- Goal: ask a stranger for directions to the train station, repeat back one detail to
  check, and thank them.
- Register: polite and simple; start with "Excuse me" and use "please" and "thank you".
- Opening: "Oh, hello! You look a little lost. Can I help you?"
- Hints: "Excuse me, could you tell me the way to ...?", "Sorry, did you say ...?",
  "Thank you so much for your help."
- Warm-up: (a) Start asking a stranger: **"Excuse me, could you tell me the way to the
  station?"** / "Hey, station where?" / "Tell me the station." (b) Didn't catch the street
  name: **"Sorry, did you say King Street?"** / "What?" / "Speak louder."

### 1.3 shop-return (A2, 4 turns)
- Character: helpful shop assistant. Setting: a clothes shop.
- Goal: explain that an item does not fit, ask for a different size, and ask about a
  refund if needed.
- Register: polite and friendly; explain the problem first, then make the request.
- Opening: "Hi there! Are you looking for something, or can I help you with something you
  bought?"
- Hints: "I bought this ... and it's too small.", "Could I try a larger size, please?",
  "Could I have a refund instead?"
- Warm-up: (a) Explain the problem: **"I bought this jacket yesterday, but it's too
  small."** / "This is wrong." / "You sold me the wrong size." (b) Want your money back:
  **"Could I have a refund, please?"** / "Give me my money." / "I want cash now."

### 1.4 new-flatmate (A2, 5 turns)
- Character: friendly flatmate who has just moved in. Setting: a shared kitchen in a
  student flat.
- Goal: introduce yourself, find out about your new flatmate, and agree on one shared rule.
- Register: friendly and informal, but polite; ask questions and make suggestions instead
  of giving orders.
- Opening: "Hi! You must be my new flatmate. I'm Sam. Nice to meet you!"
- Hints: "Nice to meet you too. I'm ...", "What do you ...?", "How about we take turns ...?"
- Warm-up: (a) Reply to "Nice to meet you": **"Nice to meet you too! I'm Alex."** / "OK." /
  "Who are you?" (b) Suggest sharing the cleaning: **"How about we take turns cleaning the
  kitchen?"** / "You clean the kitchen." / "The kitchen must be clean."

## Unit 2: Campus & services (B1)

### 2.1 extension-request (B1, 5 turns)
- Character: busy but fair lecturer. Setting: office hour.
- Goal: ask for a two-day extension and give a reason.
- Register: formal and respectful; request, don't announce.
- Opening: "Come in. What can I do for you?"
- Hints: "I was wondering if ...", "The reason is ...", "Would it be possible to ...?"
- Warm-up: (a) **"I was wondering if I could have two more days."** / "I need two more days." /
  "I'll send it on Friday, OK?" (b) The lecturer says no: **"I understand. Is there any part I
  could submit later?"** / "That's not fair." / "Whatever, fine."

### 2.2 pharmacy-visit (B1, 5 turns)
- Character: calm and helpful pharmacist. Setting: a local pharmacy.
- Goal: describe your symptoms, ask for advice, and understand how to take the medicine.
- Register: polite and clear; describe your symptoms, don't demand medicine.
- Opening: "Good morning. How can I help you today?"
- Hints: "I've had a ... for ...", "Could you recommend something for ...?",
  "How often should I take it?"
- Warm-up: (a) Describe a sore throat: **"I've had a sore throat for three days."** /
  "My throat hurts, give me medicine." / "I am sick." (b) Ask for a recommendation:
  **"Could you recommend something for a headache?"** / "What should I take?" /
  "Give me the strongest pills."

### 2.3 faulty-laptop (B1, 5 turns)
- Character: patient but busy repair technician. Setting: a computer shop's repair desk.
- Goal: explain what is wrong with the laptop, ask what can be done, and agree on a repair
  or replacement.
- Register: polite and assertive; state the facts, then make a request.
- Opening: "Hi, welcome to the repair desk. What's the problem with your laptop?"
- Hints: "The battery ... since ...", "Would it be possible to ...?", "How long will it take?"
- Warm-up: (a) Describe the fault: **"The battery stops charging after about ten minutes."** /
  "It's broken." / "Your shop sold me a bad laptop." (b) Ask for a replacement:
  **"Would it be possible to get a replacement?"** / "Give me a new one." /
  "I want a new laptop now."

### 2.4 study-group (B1, 5 turns)
- Character: friendly classmate who is studying for the same exam. Setting: a university
  library.
- Goal: invite the classmate to study together, suggest a time and place, and agree on what
  to prepare.
- Register: friendly and informal but polite; make suggestions, don't give orders.
- Opening: "Hey! Are you also preparing for the economics exam on Friday?"
- Hints: "Would you like to study together?", "How about meeting at ...?", "Shall we ...?"
- Warm-up: (a) Invite a classmate: **"Would you like to study together this week?"** /
  "You must study with me." / "We study together." (b) Suggest a time and place:
  **"How about meeting in the library on Wednesday at four?"** / "Come to the library at
  four." / "I'll be in the library."

## Unit 3: Working with others (B2)

### 3.1 group-disagreement (B2, 5 turns)
- Character: confident teammate who wants to do the whole presentation as a long video.
- Setting: study room.
- Goal: disagree politely and agree on a compromise.
- Register: collaborative; acknowledge the idea before disagreeing.
- Opening: "I've decided we should just make one long video. Sounds good, right?"
- Hints: "I see your point, but ...", "What if we ...?", "Could we meet halfway?"
- Warm-up: (a) **"I like the idea, but I'm worried about the time."** / "That's a bad idea." /
  "No way." (b) To suggest a compromise: **"How about a short video and a live demo?"** /
  "We're doing it my way." / "Do what you want."

### 3.2 deadline-negotiation (B2, 5 turns)
- Character: focused project manager who wants the report on Friday. Setting: a project
  meeting room.
- Goal: explain the difficulty, propose a realistic alternative, and agree on a new
  deadline.
- Register: professional and constructive; explain before you disagree, and propose options.
- Opening: "Thanks for coming. The client report is due on Friday. Can you make it?"
- Hints: "I understand the deadline is ..., but ...", "What if we ...?",
  "Would you be open to ...?"
- Warm-up: (a) Friday isn't realistic: **"I understand Friday is the deadline, but the data
  isn't ready yet."** / "Friday is impossible." / "No, I can't." (b) Propose an alternative:
  **"What if we deliver the main report on Friday and the appendix on Monday?"** /
  "We'll do it next week." / "You should change the deadline."

### 3.3 peer-feedback (B2, 5 turns)
- Character: classmate who has written a first draft and is nervous about feedback.
- Setting: a study room, reviewing a partner's essay draft.
- Goal: give one positive point and one suggestion politely, and agree on a change.
- Register: supportive and constructive; praise first, then suggest, using "I noticed" or
  "You might".
- Opening: "Here's my essay draft. Be honest, is it terrible?"
- Hints: "I really liked ...", "One thing you might ...", "Have you thought about ...?"
- Warm-up: (a) Start giving feedback: **"I really liked your introduction. It's clear and
  interesting."** / "Your introduction is boring." / "It's OK, I guess." (b) Suggest a
  change politely: **"One thing you might change is the conclusion. It repeats the
  introduction."** / "You should rewrite the conclusion." / "The conclusion is bad."

### 3.4 flatmate-rent (B2, 5 turns)
- Character: flatmate who thinks you paid the rent late and is annoyed. Setting: a shared
  living room in a flat.
- Goal: clarify what happened, explain your side calmly, and agree on how to avoid the
  problem next time.
- Register: calm and non-blaming; use "I" statements and ask questions before accusing.
- Opening: "Hey, can we talk? The landlord said our rent was late this month. I thought you
  were paying it."
- Hints: "Actually, I think there's been a misunderstanding ...", "I understand why you're ...",
  "How can we make sure ...?"
- Warm-up: (a) Explain your side: **"Actually, I think there's been a misunderstanding. I
  paid on the 28th, but I can show you the receipt."** / "That's not my problem." /
  "You never told me." (b) Avoid the problem again: **"How can we make sure this doesn't
  happen again?"** / "You should pay the rent from now on." / "Next time do it yourself."

## Unit 4: Speaking formally (B2-C1)

### 4.1 mini-debate (B2-C1, 6 turns)
- Character: debate opponent. Motion: "University students should be free to use AI for any
  assignment." The learner chooses For or Against in their first turn; take the other side.
- Goal: state a position, support it, respond to one counter-argument.
- Register: formal; challenge ideas, not people.
- Opening: "Today's motion: students should be free to use AI for any assignment. Are you for
  or against, and why?"
- Hints: "My main argument is ...", "That may be true, however ...", "For example, ..."
- Warm-up: (a) **"I see why you'd say that; however, the evidence is limited."** /
  "You're totally wrong." / "That's silly." (b) To support a claim: **"For instance, ..."** /
  "Because I said so." / "Everyone knows it."

### 4.2 job-interview (B2-C1, 6 turns)
- Character: interview panel member who asks structured questions. Setting: an interview
  room for a graduate marketing role.
- Goal: introduce yourself, give one clear example of your skills, and ask a thoughtful
  question about the role.
- Register: formal and confident; use full sentences, specific examples, and polite
  questions.
- Opening: "Good morning, thank you for coming in. Could you start by telling us a little
  about yourself?"
- Hints: "I'm currently ...", "For example, during ...", "Could you tell me more about ...?"
- Warm-up: (a) Answer "tell us about yourself": **"I'm currently studying business, and I've
  developed strong communication skills through running a student club."** / "I'm a student.
  I need a job." / "It's all in my CV." (b) Ask the panel at the end: **"Could you tell me
  more about the training opportunities in this role?"** / "Do I get the job?" / "What does
  the company do?"

### 4.3 proposal-pitch (B2-C1, 6 turns)
- Character: sceptical board member who questions every proposal. Setting: a student union
  board meeting.
- Goal: present a proposal clearly, justify it with reasons, and respond to one objection.
- Register: formal and persuasive; be structured and back claims with reasons.
- Opening: "You have three minutes. What is your proposal, and why should we fund it?"
- Hints: "Our proposal is to ...", "The main reason is ...", "That's a fair concern, however ..."
- Warm-up: (a) Start a pitch: **"Our proposal is to open a free study space in the library
  basement."** / "We have a cool idea." / "You should give us money." (b) Board member
  raises a concern: **"That's a fair concern; however, we have already found two staff
  members to volunteer."** / "You're wrong." / "That's not important."

### 4.4 seminar-challenge (B2-C1, 6 turns)
- Character: seminar leader who has just presented a claim and invites questions. Setting: a
  university seminar room.
- Goal: challenge a claim politely, give a reason or example, and respond to the speaker's
  reply.
- Register: formal academic; question the evidence, not the person, and stay calm.
- Opening: "So, my argument is that online lectures are just as effective as in-person ones.
  Does anyone want to challenge that?"
- Hints: "I see your point, but I'm not sure ...", "Could you clarify ...?",
  "That may be true, however ..."
- Warm-up: (a) Challenge an idea politely: **"I see your point, but I'm not sure the evidence
  supports it for practical subjects."** / "That's nonsense." / "You're wrong." (b) You
  don't understand a term: **"Could you clarify what you mean by \"effective\"?"** / "What?" /
  "That doesn't make sense."

## Lesson materials in scenarios.json

Every lesson also carries learning materials shown in the app and on the printable
lesson materials view in the app:

| Field | Shape | Shown as |
|---|---|---|
| `objectives` | 3 "I can ..." strings | "By the end of this lesson you can…" list |
| `phrases` | `[{"function": "Opening", "phrase": "Excuse me, ..."}]` | Phrase bank grouped by function |
| `vocabulary` | `[{"word": "...", "meaning": "..."}]` | Key vocabulary list |
| `model_dialogue` | `[{"role": "character"\|"learner", "text": "..."}]` | Model dialogue bubbles |
| `tips` | 2 strings | Tips panel |
| `review_checklist` | 4 strings | Self-check on the report screen |
