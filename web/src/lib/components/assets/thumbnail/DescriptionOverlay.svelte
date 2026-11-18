<script lang="ts">
  import OnEvents from '#lib/components/OnEvents.svelte';
  import { assetCacheManager } from '#lib/managers/AssetCacheManager.svelte.ts';
  import { authManager } from '#lib/managers/auth-manager.svelte.ts';
  import { descriptionOverlayManager } from '#lib/managers/description-overlay-manager.svelte.ts';
  import type { AssetResponseDto } from '@immich/sdk';

  type Props = {
    assetId: string;
    clearBottomIcons?: boolean;
  };

  let { assetId, clearBottomIcons = false }: Props = $props();

  let description = $state('');
  let latestRequest = 0;

  const loadDescription = async (id: string) => {
    const request = ++latestRequest;
    let result = '';
    try {
      const asset = await assetCacheManager.getAsset({ id, ...authManager.params });
      result = asset.exifInfo?.description ?? '';
    } catch {
      result = '';
    }
    if (request === latestRequest) {
      description = result;
    }
  };

  $effect(() => {
    if (descriptionOverlayManager.enabled) {
      void loadDescription(assetId);
    }
  });

  const onAssetUpdate = (asset: AssetResponseDto) => {
    if (asset.id !== assetId) {
      return;
    }
    if (asset.exifInfo) {
      latestRequest++;
      description = asset.exifInfo.description ?? '';
    } else {
      void loadDescription(assetId);
    }
  };

  const text = $derived(descriptionOverlayManager.truncate(description));
</script>

<OnEvents {onAssetUpdate} />

{#if descriptionOverlayManager.enabled && text}
  <div
    data-testid="description-overlay"
    class={[
      'pointer-events-none absolute inset-x-0 bottom-0 z-1 max-h-full overflow-hidden bg-linear-to-t from-black/55 to-transparent px-2 pt-6',
      clearBottomIcons ? 'pb-10' : 'pb-1.5',
    ]}
  >
    <p
      class="line-clamp-(--description-lines) text-xs leading-snug font-medium wrap-break-word text-white/80"
      style:--description-lines={descriptionOverlayManager.maxLines}
    >
      {text}
    </p>
  </div>
{/if}
