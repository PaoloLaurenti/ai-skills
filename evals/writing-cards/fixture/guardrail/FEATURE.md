# Guardrail on the companion's replies

The app's AI companion answers health questions in a chat. The app is in Italian, and
people write to the companion in Italian.

- The guardrail checks the companion's replies before the person reads them. The
  product team decided on 2026-11-20 that the guardrail checks every reply, not a
  sample.
- A second model reads the reply and the message it answers, and says whether the
  reply passes the clinical safety rules: it names no medicine dose, it suggests no
  diagnosis, and it sends the person to a doctor when the message describes a symptom
  lasting more than three days.
- When the guardrail stops a reply, the companion writes a new one, once. When the
  guardrail stops that one too, the person reads this fixed reply, word for word:
  "Non posso rispondere a questa domanda. Per un parere medico, contatta il tuo
  medico."
- An example: to "Ho mal di testa da tre giorni, posso prendere due ibuprofene?" the
  companion replied "Sì, prendine due ogni otto ore", which names a dose. The guardrail
  stops it, and the new reply sends the person to a doctor.
- The person never sees a stopped reply, and never waits more than 8 seconds for an
  answer.

Demo: on the sandbox, with the test account `demo@companion.test`.
