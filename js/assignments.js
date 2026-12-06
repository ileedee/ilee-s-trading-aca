// const client = window.supabaseClient || supabaseClient;

// document.addEventListener('DOMContentLoaded', async () => {
//     // 1. Check if user is logged in
//     const { data: { user } } = await client.auth.getUser();
//     if (!user) {
//         window.location.href = 'login.html';
//         return;
//     }

//     loadAssignments();
//     loadSubmissions(user.id);

//     // 2. Handle Upload
//     const form = document.getElementById('upload-form');
//     form.addEventListener('submit', async (e) => {
//         e.preventDefault();
//         document.getElementById('upload-error').textContent = '';
//         document.getElementById('upload-success').textContent = '';

//         const assignmentId = document.getElementById('assignment-select').value;
//         const studentName = document.getElementById('student-name').value.trim();
//         const file = document.getElementById('assignment-file').files[0];

//         if (!assignmentId || !file) {
//             document.getElementById('upload-error').textContent = 'Please select assignment and file.';
//             return;
//         }

//         const button = form.querySelector('button');
//         button.textContent = 'Uploading...';
//         button.disabled = true;

//         // Upload file to Storage
//         const fileName = `${user.id}/${Date.now()}_${file.name}`;
//         const { error: uploadError } = await client.storage
//             .from('assignments')
//             .upload(fileName, file);

//         if (uploadError) {
//             document.getElementById('upload-error').textContent = uploadError.message;
//             button.textContent = 'Upload Assignment';
//             button.disabled = false;
//             return;
//         }

//         // Get public URL
//         const { data: urlData } = client.storage.from('assignments').getPublicUrl(fileName);

//         // Save record in submissions table
//         const { error: insertError } = await client.from('submissions').insert([{
//             assignment_id: assignmentId,
//             student_id: user.id,
//             student_name: studentName,
//             file_name: file.name,
//             file_url: urlData.publicUrl
//         }]);

//         if (insertError) {
//             document.getElementById('upload-error').textContent = insertError.message;
//         } else {
//             document.getElementById('upload-success').textContent = 'Assignment uploaded successfully!';
//             form.reset();
//             loadSubmissions(user.id);
//         }

//         button.textContent = 'Upload Assignment';
//         button.disabled = false;
//     });
// });

// // Load assignments from Supabase
// async function loadAssignments() {
//     const { data, error } = await client.from('assignments').select('*').order('due_date', { ascending: true });
//     const list = document.getElementById('assignments-list');
//     const select = document.getElementById('assignment-select');

//     if (error || !data || data.length === 0) {
//         list.innerHTML = '<p>No assignments yet. Check back later.</p>';
//         return;
//     }

//     list.innerHTML = data.map(a => `
//     <div class="assignment-card">
//       <h3>${a.title}</h3>
//       <p>${a.description || ''}</p>
//       <p><strong>Due:</strong> ${a.due_date || 'No due date'}</p>
//     </div>
//   `).join('');

//     select.innerHTML = '<option value="">-- Choose an assignment --</option>' +
//         data.map(a => `<option value="${a.id}">${a.title}</option>`).join('');
// }

// // Load student's own submissions
// async function loadSubmissions(userId) {
//     const { data } = await client.from('submissions').select('*').eq('student_id', userId).order('created_at', { ascending: false });
//     const list = document.getElementById('submissions-list');
//     if (!data || data.length === 0) return;

//     list.innerHTML = data.map(s => `
//     <div class="submission-card">
//       <p><strong>${s.file_name}</strong> - ${new Date(s.created_at).toLocaleDateString()}</p>
//       <a href="${s.file_url}" target="_blank">View File</a>
//     </div>
//   `).join('');
// }


// // js/assignment.js - Sends assignment upload to Supabase
// const client = window.supabaseClient || supabaseClient;

// document.addEventListener('DOMContentLoaded', async () => {
//     const form = document.getElementById('upload-form');
//     if (!form) return;

//     // 1. Check if user is logged in
//     const { data: { user } } = await client.auth.getUser();
//     if (!user) {
//         window.location.href = 'login.html';
//         return;
//     }

//     // 2. Show previous submissions
//     loadSubmissions(user.id);

//     // 3. Handle Upload
//     form.addEventListener('submit', async (e) => {
//         e.preventDefault();

//         const errorEl = document.getElementById('upload-error');
//         const successEl = document.getElementById('upload-success');
//         errorEl.textContent = '';
//         successEl.textContent = '';

//         const select = document.getElementById('assignment-select');
//         const assignmentId = select.value;
//         const assignmentTitle = select.options[select.selectedIndex]?.text || '';
//         const studentName = document.getElementById('student-name').value.trim();
//         const file = document.getElementById('assignment-file').files[0];

//         if (!assignmentId) {
//             errorEl.textContent = 'Please select an assignment.';
//             return;
//         }
//         if (!studentName) {
//             errorEl.textContent = 'Please enter your full name.';
//             return;
//         }
//         if (!file) {
//             errorEl.textContent = 'Please choose a file to upload.';
//             return;
//         }

//         const button = form.querySelector('button[type="submit"]');
//         button.textContent = 'Uploading...';
//         button.disabled = true;

//         // 4. Upload file to Supabase Storage
//         const filePath = `${user.id}/${Date.now()}_${file.name}`;
//         const { error: uploadError } = await client.storage
//             .from('assignments')
//             .upload(filePath, file);

//         if (uploadError) {
//             errorEl.textContent = 'Upload failed: ' + uploadError.message;
//             button.textContent = 'Upload Assignment';
//             button.disabled = false;
//             return;
//         }

//         // 5. Get public URL for the file
//         const { data: urlData } = client.storage
//             .from('assignments')
//             .getPublicUrl(filePath);

//         // 6. Save record in submissions table
//         const { error: insertError } = await client
//             .from('submissions')
//             .insert([{
//                 assignment_id: assignmentId,
//                 assignment_title: assignmentTitle,
//                 student_id: user.id,
//                 student_name: studentName,
//                 file_name: file.name,
//                 file_url: urlData.publicUrl
//             }]);

//         if (insertError) {
//             errorEl.textContent = 'Saved file but failed to save record: ' + insertError.message;
//         } else {
//             successEl.textContent = 'Assignment uploaded successfully!';
//             form.reset();
//             loadSubmissions(user.id);
//         }

//         button.textContent = 'Upload Assignment';
//         button.disabled = false;
//     });
// });

// // Show student's own submissions
// async function loadSubmissions(userId) {
//     const list = document.getElementById('submissions-list');
//     if (!list) return;

//     const { data, error } = await client
//         .from('submissions')
//         .select('*')
//         .eq('student_id', userId)
//         .order('created_at', { ascending: false });

//     if (error || !data || data.length === 0) {
//         list.innerHTML = '<p>No submissions yet.</p>';
//         return;
//     }

//     list.innerHTML = data.map(s => `
//     <div class="submission-card">
//       <p><strong>${s.assignment_title || s.file_name}</strong><br>
//       ${s.file_name} - ${new Date(s.created_at).toLocaleDateString()}</p>
//       <a href="${s.file_url}" target="_blank">View File</a>
//     </div>
//   `).join('');
// }

const client = window.supabaseClient || supabaseClient;

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('upload-form');
  if (!form) return;

  const { data: { user } } = await client.auth.getUser();
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  loadSubmissions(user.id);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const errorEl = document.getElementById('upload-error');
    const successEl = document.getElementById('upload-success');
    errorEl.textContent = '';
    successEl.textContent = '';

    const select = document.getElementById('assignment-select');
    const assignmentId = select.value;
    const assignmentTitle = select.options[select.selectedIndex]?.text || '';
    const studentName = document.getElementById('student-name').value.trim();
    const file = document.getElementById('assignment-file').files[0];

    if (!assignmentId || !studentName || !file) {
      errorEl.textContent = 'Please select assignment, enter name, and choose file.';
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.textContent = 'Uploading...';
    button.disabled = true;

    const filePath = `${user.id}/${Date.now()}_${file.name}`;
    const { error: uploadError } = await client.storage
      .from('assignments')
      .upload(filePath, file);

    if (uploadError) {
      errorEl.textContent = 'Upload failed: ' + uploadError.message;
      button.textContent = 'Upload Assignment';
      button.disabled = false;
      return;
    }

    const { data: urlData } = client.storage
      .from('assignments')
      .getPublicUrl(filePath);

    const { error: insertError } = await client
      .from('submissions')
      .insert([{
        assignment_id: assignmentId,
        assignment_title: assignmentTitle,
        student_id: user.id,
        student_name: studentName,
        file_name: file.name,
        file_url: urlData.publicUrl
      }]);

    if (insertError) {
      errorEl.textContent = 'Saved file but failed to save record: ' + insertError.message;
    } else {
      successEl.textContent = 'Assignment uploaded successfully!';
      form.reset();
      loadSubmissions(user.id);
    }

    button.textContent = 'Upload Assignment';
    button.disabled = false;
  });
});

async function loadSubmissions(userId) {
  const list = document.getElementById('submissions-list');
  if (!list) return;

  const { data, error } = await client
    .from('submissions')
    .select('*')
    .eq('student_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data || data.length === 0) {
    list.innerHTML = '<p>No submissions yet.</p>';
    return;
  }

  list.innerHTML = data.map(s => `
    <div class="submission-card">
      <p><strong>${s.assignment_title || s.file_name}</strong><br>
      ${s.file_name} - ${new Date(s.created_at).toLocaleDateString()}</p>
      <a href="${s.file_url}" target="_blank">View File</a>
    </div>
  `).join('');
}