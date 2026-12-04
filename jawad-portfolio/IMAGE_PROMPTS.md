# Step 2: Generate your three images

The site already shows hand-drawn placeholder sketches. When you add your own images, they replace the sketches automatically. No code changes are needed.

## Which tool to use

- **Google Gemini** (gemini.google.com): good at following detailed style instructions, and you already use it. You can also upload your own photo and ask it to restyle the photo.
- **ChatGPT** (image generation): a good second option if Gemini's result doesn't match the style.
- Generate 2–3 versions of each image and pick the one that matches the other two best. **Consistency between the three matters more than any single image.**

## Where to put the files

Save the images into the `public/images/` folder with **exactly** these names (`.png`, `.jpg` or `.webp` all work):

| Section        | File name                                  | Shape |
|----------------|--------------------------------------------|-------|
| Who I Am       | `public/images/who-i-am.png`               | 4:3 landscape |
| My Skills      | `public/images/my-skills.png`              | 4:3 landscape |
| My Future Goal | `public/images/future-goal.png`            | 4:3 landscape |
| Your photo     | `public/images/profile.jpg` *(optional)*   | portrait, about 7:8 |

Refresh the browser. You don't need to restart the server.

---

## The shared style (already included in every prompt below)

> Hand-drawn black ink pen illustration on warm cream paper (#f5efe3), sketchbook / doodle style, confident loose lines, flat, no gradients, no 3D, no photorealism. Only accent colours: one red (#c8372d) and a highlighter yellow (#ffe25a). Lots of empty space. Landscape 4:3. No text unless specified, no watermark.

---

### Prompt 1: Who I Am
```
Hand-drawn black ink pen illustration on warm cream paper (#f5efe3), sketchbook doodle style, loose confident lines, flat colours, no gradients, no 3D, not photorealistic. Accent colours ONLY red (#c8372d) and highlighter yellow (#ffe25a). Landscape 4:3, plenty of empty space.

Subject: a young Indian man, 21, final-year engineering student, standing confidently in the centre with a determined smile. Around him, small doodles of the things he loves, connected by dotted lines: a dumbbell (gym), a cooking pan with steam, a game controller, a football, and a laptop showing a small neural-network diagram. Small red scribble underline beneath him. Mood: energetic, determined, "never give up". No text, no watermark.
```

### Prompt 2: My Skills
```
Hand-drawn black ink pen illustration on warm cream paper (#f5efe3), sketchbook doodle style, loose confident lines, flat colours, no gradients, no 3D, not photorealistic. Accent colours ONLY red (#c8372d) and highlighter yellow (#ffe25a). Landscape 4:3, plenty of empty space.

Subject: a desk seen from above, like a student's sketchbook page. In the centre, a glowing brain made of connected nodes (a transformer / neural network), highlighted in yellow. Around it, small doodles: a Python snake curled around a laptop, stacks of text documents flowing into the brain (NLP), a magnifying glass over a book (retrieval / RAG), a green leaf being scanned by a phone camera (computer vision), and a small line chart (forecasting). Mood: smart, curious, hands-on. No text, no watermark.
```

### Prompt 3: My Future Goal
```
Hand-drawn black ink pen illustration on warm cream paper (#f5efe3), sketchbook doodle style, loose confident lines, flat colours, no gradients, no 3D, not photorealistic. Accent colours ONLY red (#c8372d) and highlighter yellow (#ffe25a). Landscape 4:3, plenty of empty space.

Subject: a young man seen from behind, wearing a backpack, walking up a winding red dotted path toward a mountain peak. On the peak stands a red flag next to a small glowing chip / AI processor icon, with a yellow sun rising behind it. Along the path are three small milestone markers: a graduation cap, a laptop, and a rocket. Mood: ambitious, optimistic, forward-looking. No text, no watermark.
```

### (Optional) Your profile photo in the same style
Upload a clear photo of yourself to Gemini and say:
```
Redraw this photo as a hand-drawn black ink pen portrait on warm cream paper (#f5efe3), sketchbook style, loose confident lines, with a small highlighter-yellow (#ffe25a) accent behind the head. Keep my face recognisable. Portrait orientation, head and shoulders, plain background, no text.
```
Or just use a normal, well-lit photo. It looks good in the white frame too.

---

## Step 1 check (hallucination review, for your lab report)

All the text on the site is in `content/profile.js`. Things I **inferred or wrote as wording**, which you should confirm or correct:
- Soft skills (persistence, self-learning, problem framing, teamwork, ownership): taken from what you said about yourself and your projects.
- The future roadmap (1–2 years, 3–5 years) is a reasonable plan based on your goal. Edit it if your plans differ.
- Indian Space Lab internship: I wrote the description from your notes (drones, rocketry, fin design, pressure & stress, disaster management).
- Tech listed for Croporia, the air-pollution project and the campus platform is based on your description. Add the exact libraries you used.
