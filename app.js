document.addEventListener('DOMContentLoaded', () => {

  // --- 1. Supabase Setup ---
  // !! PASTE YOUR SUPABASE URL AND ANON KEY HERE
  const SUPABASE_URL = 'https://rrpdgfynpgnmhxkfsiex.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJycGRnZnlucGdubWh4a2ZzaWV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2Mzg1MzAsImV4cCI6MjA3NzIxNDUzMH0.INgfo8bCg7l7_k0zeAO4z0z4rBInT5ObuAalqZzGKYM';

  if (!window.supabase) {
    console.error('Supabase client is not loaded. Check the script tag in index.html.');
    return;
  }
  
  const { createClient } = window.supabase;
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // --- 2. Get DOM Elements ---
  const regForm = document.getElementById('registration-form');
  const messageContainer = document.getElementById('message-container');
  const emailInput = document.getElementById('email');
  
  // --- 3. Listen for Form Submission ---
  regForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Stop page from reloading
    showMessage('', 'success', false); // Hide any old messages

    // 1. Get form data from all fields
    const name = document.getElementById('name').value;
    const roll_no = document.getElementById('roll-no').value;
    const email = emailInput.value;
    const phone_no = document.getElementById('phone-no').value;
    const year_of_study = parseInt(document.getElementById('year-of-study').value);

    // 2. Simple Frontend Validation for Thapar email
    if (!email.endsWith('@thapar.edu')) {
      showMessage('Please use a valid @thapar.edu email address.', 'error');
      return;
    }

    // 3. Prepare the data object to send to Supabase
    // The keys (e.g., 'name', 'roll_no') must match your SQL table columns
    const registrationData = {
      name: name,
      roll_no: roll_no,
      email: email,
      phone_no: phone_no.trim() === '' ? null : phone_no_value,
      year_of_study: year_of_study
    };

    try {
      // 4. Insert data into the 'Registrations' table
      const { error } = await supabase
        .from('registrations') // Must match your table name
        .insert([registrationData]);

      if (error) {
        // If Supabase sends an error, throw it to the catch block
        throw error;
      }

      // 5. Success!
      showMessage('Registration successful! Welcome.', 'success');
      regForm.reset(); // Clear the form

    } catch (error) {
      console.error('Error saving registration:', error);
      let friendlyMessage = 'Registration failed. Please try again.';
      
      // Check for Supabase's unique constraint violation code
      if (error.code === '23505') { 
        friendlyMessage = 'Error: This Roll No. or Email is already registered.';
      } else if (error.message) {
        friendlyMessage = error.message;
      }
      
      showMessage(friendlyMessage, 'error');
    }
  });
  
  // --- 4. Helper Function to Show Messages ---
  function showMessage(message, type, show = true) {
    messageContainer.innerHTML = message;
    messageContainer.className = `message-${type}`;
    messageContainer.classList.toggle('show', show);
  }
});