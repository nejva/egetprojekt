<script>
    import { logout } from "../login/remote";
    import { deleteSession, getSessions, uploadAvatar } from "./remote";

    let { params } = $props();
</script>

<a href="/">hem</a>
<h1>Profilinställningar</h1>

<p>Välj en profilbild:</p>
<form {...uploadAvatar} enctype="multipart/form-data">
  <input {...uploadAvatar.fields.file.as("file")} />
  <button>ladda upp</button>
</form>

<form {...logout}>
    <button>logga ut</button>
</form>
 
<ol>
    {#each await getSessions() as session}
    {@const remove = deleteSession.for(session.id)}
    <li>{session.createdAt} - {session.expiresAt}</li>

    <form {...remove}>
        <button>logga ut sessionen</button>

        {#if remove.result?.error}
            <p>{remove.result.error}</p>
        {/if}
    </form>
    {/each}
</ol>

