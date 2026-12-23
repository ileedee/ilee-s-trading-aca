document.getElementById('send-video-btn').addEventListener('click', async () => {
  const title = document.getElementById('video-title').value.trim();
  const message = document.getElementById('video-message').value.trim();
  const status = document.getElementById('video-status');
  const btn = document.getElementById('send-video-btn');

  if (!title) {
    status.textContent = 'Please type the video title first.';
    return;
  }

  if (!confirm('Send this email to ALL paid students?')) return;

  btn.disabled = true;
  status.textContent = 'Sending... please wait, do not close this page.';

  const { data, error } = await supabaseClient.functions.invoke('send-new-video', {
    body: { title, message }
  });

  btn.disabled = false;

  if (error) {
    status.textContent = 'Error: ' + error.message;
  } else if (data.total === 0) {
    status.textContent = 'No approved payments found. Nobody to send to.';
  } else {
    status.textContent = `Done! Sent to ${data.sent} paid students. Failed: ${data.failed}`;
  }
});


// CERTIFICATE APPROVAL 
async function updateCertificate(approved) {
  const email = document.getElementById('certStudentEmail').value.trim().toLowerCase();
  const certNo = document.getElementById('certNumberInput').value.trim();
  const certDate = document.getElementById('certDateInput').value;
  const duration = document.getElementById('certDurationInput').value.trim();

  if (!email) { alert('Enter student email'); return; }
  if (approved && (!certNo || !certDate || !duration)) {
    alert('Enter Certificate No, Date and Duration');
    return;
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      certificate_approved: approved,
      certificate_no: certNo || null,
      certificate_date: certDate || null,
      certificate_duration: duration || null
    })
    .eq('email', email)
    .select();

  if (error) { alert(error.message); return; }
  if (!data || data.length === 0) {
    alert('Student not found. Check email, or student has no profile row yet.');
    return;
  }

  alert(approved ? 'Certificate approved for ' + email : 'Certificate approval removed');
}

document.getElementById('approveCertBtn')
  .addEventListener('click', () => updateCertificate(true));

document.getElementById('revokeCertBtn')
  .addEventListener('click', () => updateCertificate(false));