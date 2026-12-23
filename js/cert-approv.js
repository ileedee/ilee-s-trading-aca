
// second



async function loadStudents() {
    const list = document.getElementById('studentList');
    const user = await checkAdmin();
    if (!user) return;

    const { data: students, error } = await supabaseClient
        .from('profiles')
        .select('id, full_name, email, phone, certificate_approved, certificate_no, certificate_date, certificate_duration, certificate_requested')
        .order('created_at', { ascending: true });

    if (error) {
        list.innerHTML = 'Error loading students: ' + error.message;
        console.log(error);
        return;
    }

    if (!students || students.length === 0) {
        list.innerHTML = 'No students found in profiles table.';
        return;
    }

    list.innerHTML = students.map(student => `
        <div class="student-row" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 0;border-bottom:1px solid rgba(255,255,255,.12);">
            <div style="flex:1;min-width:220px;">
                <strong>${student.full_name || 'No name'}</strong><br>
                <small>${student.email || ''}</small><br>
                <small>
                    ${student.certificate_approved
            ? '✅ Approved: ' + (student.certificate_no || '') + ' | ' + (student.certificate_date || '') + ' | ' + (student.certificate_duration || '')
            : student.certificate_requested
                ? '🟡 Certificate requested - waiting approval'
                : '⏳ Not approved yet'}
                </small>
            </div>
            <input type="text" id="duration-${student.id}" placeholder="Duration e.g. 4 Weeks" value="${student.certificate_duration || ''}" style="padding:10px 12px;border-radius:10px;">
            <button class="btn btn-primary" onclick="approveStudent('${student.email}', '${student.id}')">Approve</button>
            <button class="btn btn-outline" onclick="revokeStudent('${student.email}')">Remove</button>
        </div>
    `).join('');
}

async function approveStudent(email, studentId) {
    const duration = document.getElementById('duration-' + studentId).value.trim();
    if (!duration) { alert('Enter duration first, e.g. 4 Weeks'); return; }

    const { data, error } = await supabaseClient.rpc('approve_certificate', {
        student_email: email,
        cert_duration: duration
    });



    if (error) { alert(error.message); return; }

    const { error: emailError } = await supabaseClient.functions.invoke(
        'send-certificate-email',
        { body: { studentId: studentId } }
    );
    if (emailError) {
        const detail = await emailError.context?.text();
        console.error('Email failed detail:', detail);
    }

    alert('Certificate approved for ' + email + '\nCertificate No: ' + data);
    loadStudents();
}

async function revokeStudent(email) {
    const { error } = await supabaseClient
        .from('profiles')
        .update({ certificate_approved: false })
        .eq('email', email);

    if (error) { alert(error.message); return; }
    alert('Certificate approval removed for ' + email);
    loadStudents();
}

// Auto-load student list on page open
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadStudents);
} else {
    loadStudents();
}