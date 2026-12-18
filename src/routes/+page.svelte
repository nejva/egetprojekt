<script lang="ts">
    import { addWishlists, deleteWishlists, getWishlists } from "./wishlist.remote";
    import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<a href="/profile">gå till profil</a>

{#if data.username}
    <h2>Inloggad som: {data.username}</h2>
{/if}

{#if data.avatarUrl}
    <img src={data.avatarUrl} alt="profilbild" width="48" height="48" />
{/if}

<h1>Tomtens samling av önskelistor</h1>

<ul>
    {#each await getWishlists() as wishlist}
    {@const remove = deleteWishlists.for(wishlist.id)}
    <li>
        <a href="/wishlist/{wishlist.id}">{wishlist.name}</a>

        <form {...remove}>
            <button>delete</button>
            {#if remove.result?.error}
                <p>{remove.result.error}</p>
            {/if}
        </form>
    </li>
    {/each}
</ul>

<form {...addWishlists}>
    <button>lägg till</button>
    {#if addWishlists.result?.error}
        <p>{addWishlists.result.error}</p>
    {/if}
</form>
