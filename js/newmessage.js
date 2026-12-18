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