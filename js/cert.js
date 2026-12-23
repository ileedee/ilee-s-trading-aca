<script>
    const certificateBtn = document.getElementById('certificateBtn');

    if (certificateBtn) {
        certificateBtn.addEventListener('click', async (e) => {
            e.preventDefault();

            const { data: { user } } = await supabaseClient.auth.getUser();
            if (!user) { window.location.href = 'login.html'; return; }

            const { data: profile, error } = await supabaseClient
                .from('profiles')
                .select('certificate_approved')
                .eq('id', user.id)
                .single();

            if (error || !profile || profile.certificate_approved !== true) {
                alert('TRAINING NOT COMPLETED YET');
                return;
            }

            window.location.href = 'certificate.html';
        });
  }
</script>