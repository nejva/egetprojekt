<script lang="ts">
    import { login } from "./remote";
</script>


<form {...login}>
    {#if login.result?.error}
        <p>{login.result.error}</p>
    {/if}
    
    <input {...login.fields.username.as("text")} data-testid="username" />
    <input {...login.fields._password.as("password")} data-testid="password" />
    <button>login</button>
</form>
<a href="/register">registrera</a>
