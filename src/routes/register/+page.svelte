<script>
    import { register } from "./remote";
</script>

<form {...register}>
    {#if register.result?.error}
        <p>{register.result.error}</p>
    {/if}
    
    <input {...register.fields.username.as("text")} data-testid="username" />
    <input {...register.fields._password.as("password")} data-testid="password" />
    <button>register</button>
</form>
<a href="/login">logga in</a>