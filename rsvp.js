const form = document.querySelector('#rsvp-form');
const submit = document.querySelector('#rsvp-submit');
const status = document.querySelector('#rsvp-status');
const dateFormatter = new Intl.DateTimeFormat('hi-IN', {
  day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata'
});
const timeFormatter = new Intl.DateTimeFormat('hi-IN', {
  hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata'
});
let priorPayload;
let submissionId;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  const data = Object.fromEntries(new FormData(form));
  const payload = JSON.stringify(data);
  if (payload !== priorPayload) {
    priorPayload = payload;
    submissionId = crypto.randomUUID();
  }

  submit.disabled = true;
  delete status.dataset.error;
  status.textContent = 'जानकारी भेज रहे हैं…';

  try {
    const cfg = window.WEDDING_CONFIG || {};
    const response = await fetch(form.action, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.supabaseAnonKey,
        Authorization: 'Bearer ' + cfg.supabaseAnonKey
      },
      body: JSON.stringify({ ...data, submissionId }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }
    const arrival = new Date(data.arrivalDate + 'T' + data.arrivalTime + ':00+05:30');
    status.textContent = 'RSVP मिल गया। आप ' + dateFormatter.format(arrival)
      + ' को ' + timeFormatter.format(arrival) + ' बजे (IST) पहुँचेंगे। धन्यवाद!';
    form.reset();
  } catch (error) {
    status.dataset.error = '';
    status.textContent = error instanceof Error && error.name === 'Error' && error.message
      ? error.message : 'RSVP भेजने में दिक्कत हुई। कृपया दोबारा कोशिश करें।';
  } finally {
    submit.disabled = false;
  }
});
