<template>
  <main class="login">
    <h1>Login</h1>

    <form class="login-form" id="form" @submit.prevent="handleSubmitting">
      <label for="login-email">Email</label>
      <input
        id="login-email"
        type="email"
        v-model="email"
        name="email"
        autocomplete="email"
        required
      />

      <label for="login-password">Password</label>
      <input
        id="login-password"
        type="password"
        v-model="password"
        name="password"
        autocomplete="current-password"
        required
        minlength="8"
        maxlength="14"
      />

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

      <button type="submit">Submit</button>
      <router-link class="signup-link" to="/signup">Sign up</router-link>
    </form>
  </main>
</template>

<script>
export default {
  name: 'LoginVue',

  data() {
    return {
      email: '',
      password: '',
      errorMessage: '',
    }
  },

  methods: {
    handleSubmitting() {
      this.errorMessage = ''

      fetch('http://localhost:3000/auth/login', {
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
        .then((response) => {
          return response.json().then((data) => {
            return { ok: response.ok, data: data }
          })
        })
        .then((result) => {
          if (!result.ok) {
            throw new Error(result.data.error || 'Login failed')
          }

          if (result.data.token) {
            localStorage.setItem('token', result.data.token)
          }

          this.$router.push('/')
        })
        .catch((err) => {
          this.errorMessage = err.message || 'Unable to reach server.'
        })
    },
  },
}
</script>

<style scoped>
.login {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100%;
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: sans-serif;
  color: #1e293b;
}

.login h1 {
  margin: 0 0 1rem;
  font-size: 1.5rem;
  text-align: center;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
  max-width: 24rem;
  padding: 1.25rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
}

.login-form label {
  margin-top: 0.4rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.login-form input {
  box-sizing: border-box;
  width: 100%;
  padding: 0.55rem 0.65rem;
  border: 1px solid #94a3b8;
  border-radius: 4px;
  font: inherit;
}

.login-form input:focus {
  outline: none;
  border-color: #1d4ed8;
}

.login-form button {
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

.login-form button:hover {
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

.signup-link {
  margin-top: 0.25rem;
  text-align: center;
  font-size: 0.9rem;
  color: #1d4ed8;
  text-decoration: none;
}

.signup-link:hover {
  text-decoration: underline;
}
</style>