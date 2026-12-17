<script lang="ts">
    import { createItem, deleteItem, getItems, getWishlist } from './remote.js';

    let { params } = $props();
</script>

{#each await getWishlist({id: params.id}) as wishlist}
<h1>{wishlist.name}</h1>
{/each}

<ul>
    {#each await getItems(params.id) as item}
    {@const remove = deleteItem.for(item.id)}
    <li>
        <p>{item.text}</p>

        {#if item.imageUrl}
            <img src={item.imageUrl} alt="bild av önskan" width="48" height="48" />
        {/if}
    </li>
    <form {...remove}>
        <button>Ta bort önskan</button>

        {#if remove.result?.error}
            <p>{remove.result.error}</p>
        {/if}
    </form>
    {/each}
</ul>

<form {...createItem} enctype="multipart/form-data">
    <input {...createItem.fields.wishlistId.as("hidden", params.id)} />
    <input {...createItem.fields.text.as("text")} />
    <input {...createItem.fields.imageUrl.as("file")} />

    <button>Önska</button>

    {#if createItem.result?.error}
        <p>{createItem.result.error}</p>
    {/if}
</form>

