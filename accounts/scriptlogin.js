
(() => {
  'use strict';

  // ==========================================
  // CONFIGURATION
  // ==========================================


  var DEMO_CODE;
  const RESEND_SECONDS = 30;
  var real_account;

  // Demo API - replace with real backend requests
  DEMO_CODE = window.CODERMAN;
  const api = {
    
    login: (email, password) =>
      new Promise(resolve => setTimeout(() => resolve(true), 900)),

    verify: code =>
      new Promise(resolve => {
        DEMO_CODE = window.CODERMAN;
        if (DEMO_CODE != '') {

          if (DEMO_CODE == code) {
            resolve(true);
          } else {
            resolve(false);
          }

        } else {
          
          resolve(false);
        }

      }),                   
    verifyy: code =>
      new Promise(resolve =>
        setTimeout(() =>  console.log('From dcode: '+ DEMO_CODE), resolve(Number(code) === Number(DEMO_CODE)), 800)
      ),

    resend: () =>
      new Promise(resolve => setTimeout(resolve, 500))
  };

  // ==========================================
  // HTML ELEMENTS
  // ==========================================

  const $ = id => document.getElementById(id);

  const form = $('loginForm');
  const emailEl = $('acc_email');
  const pwEl = $('acc_password');

  const overlay = $('overlay');
  const otpBox = $('otp');
  const digits = [...otpBox.querySelectorAll('input')];

  const verifyBtn = $('verifyBtn');
  const resendBtn = $('resendBtn');
  const otpErr = $('otpErr');

  let timer = null;
  let lastFocus = null;
  let isVerifying = false;

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  function setLoading(btn, loading) {
    btn.classList.toggle('loading', loading);
    btn.disabled = loading;
  }

  function setError(input, msgEl, message) {
    msgEl.textContent = message;

    if (input) {
      input.setAttribute(
        'aria-invalid',
        message ? 'true' : 'false'
      );
    }
  }

  function maskEmail(email) {
    const [user, domain] = email.split('@');

    return user.slice(0, Math.min(2, user.length))
      + '•••@' + domain;
  }

  function getCode() {
    return digits.map(input => input.value).join('');
  }

  // ==========================================
  // 1. CHECK EMAIL AND PASSWORD
  // ==========================================

  async function checkCredentials() {

    const email = emailEl.value.trim();
    const password = pwEl.value;

    let valid = true;

    // Check email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError(
        emailEl,
        $('emailErr'),
        'Enter a valid email address.'
      );

      valid = false;
    } else {
      setError(emailEl, $('emailErr'), '');
    }

    // Check password
    if (password.length < 4) {
      setError(
        pwEl,
        $('pwErr'),
        'Password must be at least 4 characters.'
      );

      valid = false;
    } else {
      setError(pwEl, $('pwErr'), '');
    }

    if (!valid) {
      if (emailEl.getAttribute('aria-invalid') === 'true') {
        emailEl.focus();
      } else {
        pwEl.focus();
      }

      return false;
    }

    // Credentials passed frontend validation
    return await verifyLogin(email, password);
  }

  // ==========================================
  // 2. VERIFY LOGIN CREDENTIALS
  // ==========================================

  async function verifyLogin(email, password) {

    const loginBtn = $('loginBtn');

    setLoading(loginBtn, true);
    
    logsmaster();
    
    // try {

    //   const result = await api.login(email, password);

    //   if (!result) {
    //     setError(
    //       null,
    //       $('pwErr'),
    //       'Incorrect email or password.'
    //     );

    //     return false;
    //   }

    //   // Successful login check: show OTP popup
    //   // showVerificationPopup(email);

    //   return true;

    // } catch (error) {

    //   setError(
    //     null,
    //     $('pwErr'),
    //     'Unable to sign in. Please try again.'
    //   );

    //   return false;

    // } finally {
    //   setLoading(loginBtn, false);
    // }
  }

  // ==========================================
  // 3. security code verification
  // ==========================================
  async function getmlcode() {
  var docRef = db.collection("CODES").doc('rate');

  docRef.get().then((doc) => {
      if (doc.exists) {
          console.log("Document data:", doc.data());
          return doc.data().number;
          
      } else {
          // doc.data() will be undefined in this case
          console.log("No such code!");
          return null;

         
      }
  }).catch((error) => {
      console.log("Error getting code:", error);
      return null;

  });

}

// async function loadRate() {
  
//   const result = await getUSERCODE();
//   console.log('LOAD RATE: '+result);

  
//   if (result) {
//     const rate = Number(result);
//     DEMO_CODE = rate;
//     console.log(rate);
//     console.log('DEmocode ='+result + '-Codee: '+ code);
    
//   }else{
//     console.log('LOAD RATE: '+result);

//   }
// }

// loadRate();

  // ==========================================
  // 3. SHOW VERIFICATION POPUP
  // ==========================================

  function showVerificationPopup(email) {

    console.log('This: ');
    
    lastFocus = document.activeElement;

    $('maskedEmail').textContent = maskEmail(email);

    $('otpView').hidden = false;
    $('doneView').hidden = true;

    digits.forEach(input => input.value = '');

    otpErr.textContent = '';

    overlay.hidden = false;

    digits[0].focus();

    $('verifyCard').hidden = false;

    startCountdown();
  }

  // ==========================================
  // 4. VERIFY OTP CODE
  // ==========================================

  async function verifyOTP() {

    if (isVerifying) return false;

    const code = getCode();
    DEMO_CODE = getUSERCODE();
    

    if (code.length !== digits.length) {
      otpErr.textContent = 'Enter all 6 digits of your code.';
      return false;
    }

    isVerifying = true;
    setLoading(verifyBtn, true);

    try {

      const valid = await api.verify(code);

      if (valid) {

        $('otpView').hidden = true;
        $('doneView').hidden = false;

        clearInterval(timer);

        // Redirect after successful authentication:
        setTimeout(() => {
          // location.href = '/dashboard';
          console.log('Account #: ' + window.MASTERACCOUNT);
          real_account = window.MASTERACCOUNT;
          
          GETBANKSERVICE(real_account);
        }, 1600);

        return true;

      } else {

        otpErr.textContent =
          'That code isn’t right. Check your email and try again.';

          
        otpBox.classList.remove('shake');
        void otpBox.offsetWidth;
        otpBox.classList.add('shake');

        digits.forEach(input => input.value = '');
        digits[0].focus();

        return false;
      }

    } catch (error) {

      otpErr.textContent =
        'Verification failed. Please try again.';

      return false;

    } finally {

      isVerifying = false;
      setLoading(verifyBtn, false);

    }
  }

  // ==========================================
  // 5. RESEND OTP
  // ==========================================

  async function resendOTP() {

    if (resendBtn.disabled) return;

    resendBtn.disabled = true;

    try {

      await api.resend();

      otpErr.textContent = '';

      digits.forEach(input => input.value = '');

      digits[0].focus();

      startCountdown();

    } catch (error) {

      otpErr.textContent =
        'Unable to resend code. Please try again.';

      resendBtn.disabled = false;
      resendBtn.textContent = 'Resend code';

    }
  }

  // ==========================================
  // 6. CLOSE VERIFICATION POPUP
  // ==========================================

  function closeVerificationPopup() {

    overlay.hidden = true;

    clearInterval(timer);

    if (lastFocus) {
      lastFocus.focus();
    }
  }

  // ==========================================
  // 7. COUNTDOWN TIMER
  // ==========================================

  function startCountdown() {

    let left = RESEND_SECONDS;

    resendBtn.disabled = true;

    resendBtn.textContent = `Resend code in ${left}s`;

    clearInterval(timer);

    timer = setInterval(() => {

      left--;

      if (left <= 0) {

        clearInterval(timer);

        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend code';

      } else {

        resendBtn.textContent = `Resend code in ${left}s`;

      }

    }, 1000);
  }

  // ==========================================
  // 8. PASSWORD VISIBILITY
  // ==========================================

  function togglePassword(e) {

    const show = pwEl.type === 'password';

    pwEl.type = show ? 'text' : 'password';

    e.currentTarget.textContent = show ? 'Hide' : 'Show';

    e.currentTarget.setAttribute('aria-pressed', show);

    e.currentTarget.setAttribute(
      'aria-label',
      show ? 'Hide password' : 'Show password'
    );
  }

  // ==========================================
  // 9. OTP INPUT HANDLING
  // ==========================================

  function setupOTPInputs() {

    digits.forEach((input, index) => {

      input.addEventListener('input', () => {

        input.value = input.value.replace(/\D/g, '').slice(-1);

        otpErr.textContent = '';

        if (input.value && index < digits.length - 1) {
          digits[index + 1].focus();
        }

        if (getCode().length === digits.length) {
          verifyOTP();
        }
      });

      input.addEventListener('keydown', e => {

        if (e.key === 'Backspace' && !input.value && index > 0) {
          digits[index - 1].focus();
        }

        if (e.key === 'ArrowLeft' && index > 0) {
          digits[index - 1].focus();
        }

        if (e.key === 'ArrowRight' && index < digits.length - 1) {
          digits[index + 1].focus();
        }
      });

      input.addEventListener('focus', () => input.select());

      input.addEventListener('paste', e => {

        e.preventDefault();

        const pasted = (
          e.clipboardData.getData('text') || ''
        ).replace(/\D/g, '').slice(0, digits.length);

        pasted.split('').forEach((char, i) => {
          digits[i].value = char;
        });

        digits[Math.min(pasted.length, digits.length - 1)].focus();

        if (pasted.length === digits.length) {
          verifyOTP();
        }
      });
    });
  }

  // ==========================================
  // 10. ANIMATED BUBBLES
  // ==========================================

  function createBubbles() {

    const bubbles = $('bubbles');

    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {

      for (let i = 0; i < 24; i++) {

        const bubble = document.createElement('span');

        const size = 6 + Math.random() * 26;

        bubble.className = 'bubble';

        bubble.style.cssText =
          `left:${Math.random() * 100}%;--s:${size.toFixed(1)}px;` +
          `--d:${(9 + Math.random() * 12).toFixed(1)}s;` +
          `--delay:${(-Math.random() * 20).toFixed(1)}s;` +
          `--x:${((Math.random() - .5) * 90).toFixed(0)}px`;

        bubbles.appendChild(bubble);
      }
    }
  }

  // ==========================================
  // 11. CONNECT BUTTONS TO FUNCTIONS
  // ==========================================

  form.addEventListener('submit', e => {
    e.preventDefault();
    
    checkCredentials();
  });

  $('togglePw').addEventListener('click', togglePassword);

  [emailEl, pwEl].forEach(input => {

    input.addEventListener('input', () => {

      const errorId = input === emailEl ? 'emailErr' : 'pwErr';

      setError(input, $(errorId), '');

    });
  });

  verifyBtn.addEventListener('click', verifyOTP);

  resendBtn.addEventListener('click', resendOTP);

  $('cancelBtn').addEventListener('click', closeVerificationPopup);

  document.addEventListener('keydown', e => {

    if (e.key === 'Escape' && !overlay.hidden) {
      closeVerificationPopup();
    }
  });

  // ==========================================
  // 12. INITIALIZE APPLICATION
  // ==========================================

  setupOTPInputs();
  createBubbles();

  // ==========================================
  // 13. MAKE FUNCTIONS AVAILABLE GLOBALLY
  // ==========================================

  window.loginFunctions = {
    setError,
    checkCredentials,
    verifyLogin,
    showVerificationPopup,
    verifyOTP,
    resendOTP,
    closeVerificationPopup,
    startCountdown,
    setLoading,
    togglePassword
  };

})();
