<template>
  <main class="signup">
    <h1>Sign up</h1>

    <form class="signup-form" id="form" @submit.prevent="handleSubmitting">
      <label for="signup-email">Email</label>
      <input
        id="signup-email"
        v-model="email"
        type="email"
        autocomplete="email"
        required
      />

      <label for="signup-password">Password</label>
      <input
        id="signup-password"
        v-model="password"
        type="password"
        autocomplete="new-password"
        :aria-invalid="showFeedback && passwordErrors.length > 0"
        :aria-describedby="showFeedback ? 'password-feedback' : null"
        @blur="showFeedback = showFeedback || password.length > 0"
      />

      <div id="password-feedback" aria-live="polite">
        <div v-if="showFeedback && passwordErrors.length" class="error">
          <strong>The password is not valid.</strong>
          <ul>
            <li v-for="error in passwordErrors" :key="error">
              {{ error }}
            </li>
          </ul>
        </div>
        <p v-else-if="showFeedback" class="success">
          The password is valid.
        </p>
      </div>

      <p v-if="serverError" class="error">{{ serverError }}</p>

      <button type="submit">Sign up</button>

    </form>
  </main>
</template>

<script>
export default {
  name: 'SignUpView',

  data() {
    return {
      email: '',
      password: '',
      showFeedback: false,
      serverError: '',
    }
  },

  computed: {
    passwordErrors() {
      const password = this.password
      const errors = []

      if (password.length < 8 || password.length > 14) {
        errors.push('Use 8 to 14 characters.')
      }
      if (!/[A-Z]/.test(password)) {
        errors.push('Include at least one uppercase letter.')
      }
      if ((password.match(/[a-z]/g) || []).length < 2) {
        errors.push('Include at least two lowercase letters.')
      }
      if (!/[0-9]/.test(password)) {
        errors.push('Include at least one number.')
      }
      if (!/^[A-Z]/.test(password)) {
        errors.push('Start with an uppercase letter.')
      }
      if (!password.includes('_')) {
        errors.push('Include an underscore (_).')
      }

      return errors
    },
  },

  methods: {
    async handleSubmitting() {
      this.showFeedback = true
      this.serverError = ''

      if (this.passwordErrors.length > 0) {
        return
      }

      try {
        const response = await fetch('http://localhost:3000/auth/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            email: this.email,
            password: this.password,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          this.serverError = data.error || 'Sign up failed.'
          return
        }

        if (data.token) {
          localStorage.setItem('token', data.token)
        }
        this.$router.push('/')
      } catch (err) {
        this.serverError = 'Unable to reach server.'
      }
    },
  },
}
</script>

<style scoped>
.signup {
  box-sizing: border-box;
  width: 100%;
  max-width: 24rem;
  margin: 2.5rem auto;
  padding: 0 1rem;
  font-family: sans-serif;
  color: #1e293b;
}

.signup h1 {
  margin-bottom: 1rem;
  font-size: 1.5rem;
  text-align: center;
}

.signup-form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.25rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
}

.signup-form label {
  margin-top: 0.4rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.signup-form input {
  box-sizing: border-box;
  width: 100%;
  padding: 0.55rem 0.65rem;
  border: 1px solid #94a3b8;
  border-radius: 4px;
  font: inherit;
}

.signup-form input:focus {
  outline: none;
  border-color: #1d4ed8;
}

.signup-form input[aria-invalid='true'] {
  border-color: #b91c1c;
}

button {
  margin-top: 0.85rem;
  padding: 0.65rem 1rem;
  border: 1px solid #1d4ed8;
  border-radius: 4px;
  background: #1d4ed8;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

button:hover {
  background: #1e40af;
}

.error {
  margin: 0.5rem 0 0;
  padding: 0.6rem 0.75rem;
  border-left: 3px solid #b91c1c;
  background: #fef2f2;
  color: #991b1b;
  font-size: 0.875rem;
}

.error ul {
  margin: 0.3rem 0 0;
  padding-left: 1.1rem;
}

.success {
  margin: 0.5rem 0 0;
  padding: 0.55rem 0.75rem;
  border-left: 3px solid #15803d;
  background: #f0fdf4;
  color: #166534;
  font-size: 0.875rem;
}
</style>