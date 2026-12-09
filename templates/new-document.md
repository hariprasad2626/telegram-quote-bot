# Daily Quote Document Template

Use this template for creating new daily quote documents.

## Instructions

1. Replace the example questions with your actual content
2. Use `Section N` headers to separate topics (optional)
3. Number each question with `N. Question` format
4. Answer appears on following lines (indented with 2-3 spaces)
5. Leave a blank line between Q&A pairs

## Example Format

```
Section 1
1. What is the supreme duty?
   The supreme duty is unmotivated devotion to the Supreme.

2. How does one find peace?
   By surrendering to the Supreme.

Section 2
3. What is the soul?
   The soul is eternal, full of bliss.

4. Why do we suffer?
   Due to attachment and ignorance of our true nature.
```

## Adding to Configuration

After creating your document:

1. Save it in the `documents/` folder
2. Update `data/quotes-config.json` to include:
   ```json
   {
     "name": "your_doc_name",
     "file": "Your Doc Name.md",
     "enabled": true,
     "schedule": "daily",
     "time_utc": "03:30"
   }
   ```

## Tips

- Each question gets one quote delivered per day
- Section headers are optional but help organize topics
- Keep answers concise (Telegram message limit: 4000 chars)
- Test with `/api/send-quote` endpoint before going live

---

*Template created for Telegram Quote Bot deployment*