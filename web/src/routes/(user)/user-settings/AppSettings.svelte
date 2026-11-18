<script lang="ts">
  import type { ComboBoxOption } from '#lib/components/shared-components/Combobox.svelte';
  import SettingsLanguageSelector from '#lib/components/shared-components/settings/SettingsLanguageSelector.svelte';
  import { fallbackLocale, locales } from '#lib/constants.ts';
  import {
    DESCRIPTION_OVERLAY_LENGTH_RANGE,
    DESCRIPTION_OVERLAY_LINES_RANGE,
    descriptionOverlayManager,
  } from '#lib/managers/description-overlay-manager.svelte.ts';
  import {
    alwaysLoadOriginalFile,
    alwaysLoadOriginalVideo,
    autoPlayVideo,
    localeSetting,
    loopVideo,
    playVideoThumbnailOnHover,
    showDeleteModal,
  } from '#lib/stores/preferences.store.ts';
  import { createDateFormatter, findLocale } from '#lib/utils.ts';
  import { Field, NumberInput, Switch, Text, Theme, ThemePreference, themeManager } from '@immich/ui';
  import { onMount } from 'svelte';
  import { t } from 'svelte-i18n';
  import { fade } from 'svelte/transition';
  import SettingCombobox from './SettingCombobox.svelte';

  let time = $state(new Date());

  onMount(() => {
    const interval = setInterval(() => {
      time = new Date();
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  });

  const getAllLanguages = (): ComboBoxOption[] => {
    return locales
      .filter(({ code }) => Intl.NumberFormat.supportedLocalesOf(code).length > 0)
      .map((locale) => ({
        label: locale.name,
        value: locale.code,
      }));
  };

  const handleToggleLocaleBrowser = () => {
    $localeSetting = $localeSetting === 'default' ? fallbackLocale.code : 'default';
  };

  const handleLocaleChange = (newLocale: string | undefined) => {
    if (newLocale) {
      $localeSetting = newLocale;
    }
  };
  let editedLocale = $derived(findLocale($localeSetting).code);
  let selectedDate: string = $derived(createDateFormatter(editedLocale).formatDateTime(time));
  let selectedOption = $derived({
    value: findLocale(editedLocale).code || fallbackLocale.code,
    label: findLocale(editedLocale).name || fallbackLocale.name,
  });

  const handleToggleSystemTheme = (checked: boolean) => {
    const current = themeManager.value === Theme.Dark ? ThemePreference.Dark : ThemePreference.Light;
    themeManager.setPreference(checked ? ThemePreference.System : current);
  };
</script>

<section class="my-4">
  <div in:fade={{ duration: 500 }}>
    <div class="flex flex-col gap-6 sm:ms-8">
      <Field label={$t('theme_selection')} description={$t('theme_selection_description')}>
        <Switch
          checked={themeManager.preference === ThemePreference.System}
          onCheckedChange={handleToggleSystemTheme}
        />
      </Field>

      <SettingsLanguageSelector showSettingDescription />

      <Field label={$t('use_browser_locale')} description={$t('use_browser_locale_description')}>
        <Switch checked={$localeSetting === 'default'} onCheckedChange={handleToggleLocaleBrowser} />
        <Text size="small" class="mt-2 font-mono text-sm">{selectedDate}</Text>
      </Field>

      {#if $localeSetting !== 'default'}
        <SettingCombobox
          comboboxPlaceholder={$t('searching_locales')}
          {selectedOption}
          options={getAllLanguages()}
          title={$t('custom_locale')}
          subtitle={$t('custom_locale_description')}
          onSelect={(combobox) => handleLocaleChange(combobox?.value)}
        />
      {/if}

      <Field label={$t('display_original_photos')} description={$t('display_original_photos_setting_description')}>
        <Switch bind:checked={$alwaysLoadOriginalFile} />
      </Field>

      <Field label={$t('video_hover_setting')} description={$t('video_hover_setting_description')}>
        <Switch bind:checked={$playVideoThumbnailOnHover} />
      </Field>

      <Field
        label={$t('setting_video_viewer_auto_play_title')}
        description={$t('setting_video_viewer_auto_play_subtitle')}
      >
        <Switch bind:checked={$autoPlayVideo} />
      </Field>

      <Field label={$t('loop_videos')} description={$t('loop_videos_description')}>
        <Switch bind:checked={$loopVideo} />
      </Field>

      <Field label={$t('play_original_video')} description={$t('play_original_video_setting_description')}>
        <Switch bind:checked={$alwaysLoadOriginalVideo} />
      </Field>

      <Field
        label="Show descriptions on thumbnails"
        description="Overlay the beginning of each photo's description on its thumbnail in the timeline and other photo grids"
      >
        <Switch
          checked={descriptionOverlayManager.enabled}
          onCheckedChange={(checked) => (descriptionOverlayManager.enabled = checked)}
        />
      </Field>

      {#if descriptionOverlayManager.enabled}
        <Field
          label="Maximum lines on thumbnails"
          description="Show at most this many lines of the description, from {DESCRIPTION_OVERLAY_LINES_RANGE.min} to {DESCRIPTION_OVERLAY_LINES_RANGE.max}"
        >
          <NumberInput
            bind:value={
              () => descriptionOverlayManager.maxLines,
              (value) => {
                if (value !== undefined) {
                  descriptionOverlayManager.maxLines = value;
                }
              }
            }
            min={DESCRIPTION_OVERLAY_LINES_RANGE.min}
            max={DESCRIPTION_OVERLAY_LINES_RANGE.max}
            step={1}
          />
        </Field>

        <Field
          label="Maximum characters on thumbnails"
          description="Show at most this many characters of the description, from {DESCRIPTION_OVERLAY_LENGTH_RANGE.min} to {DESCRIPTION_OVERLAY_LENGTH_RANGE.max}. Whichever limit is reached first applies."
        >
          <NumberInput
            bind:value={
              () => descriptionOverlayManager.maxLength,
              (value) => {
                if (value !== undefined) {
                  descriptionOverlayManager.maxLength = value;
                }
              }
            }
            min={DESCRIPTION_OVERLAY_LENGTH_RANGE.min}
            max={DESCRIPTION_OVERLAY_LENGTH_RANGE.max}
            step={1}
          />
        </Field>
      {/if}

      <Field
        label={$t('permanent_deletion_warning')}
        description={$t('permanent_deletion_warning_setting_description')}
      >
        <Switch bind:checked={$showDeleteModal} />
      </Field>
    </div>
  </div>
</section>
