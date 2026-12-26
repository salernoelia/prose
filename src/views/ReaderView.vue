<script
    setup
    lang="ts"
>
import { computed, onMounted, onUnmounted, ref, toRef } from "vue";
import { useSettings } from "../composables/useSettings";
import { useReader } from "../composables/useReader";
import { useAnnotations } from "../composables/useAnnotations";
import {
    ReaderClickZones,
    ReaderDock,
    ReaderContentsPanel,
    ReaderAnnotationPopover,
    ReaderQuickSettings,
    ReaderImageViewer,
    ReaderHeader,
    type ContentsTab,
    type SelectionAction,
} from "../components/reader";
import { TickBar } from "../components/ui";
import { useReadingStats } from "../composables/useReadingStats";
import { formatDuration } from "../lib/format";
import { useSync } from "../composables/useSync";
import { startSession, endSession } from "../composables/useReadingTracker";
import {
    googleSearchUrl,
    openExternal,
    translateUrl,
    wikipediaUrl,
} from "../lib/externalLookup";
import type { BookDto, BookmarkDto, HighlightDto } from "../ipc/types";

const props = defineProps<{
    book: BookDto;
}>();

const emit = defineEmits<{
    (e: "back-to-library"): void;
}>();

const { clickZoneSize, translationLanguage } = useSettings();



const {
    host,
    loading,
    error,
    locator,
    progress,
    toc,
    chapters,
    chapterHref,
    hasToc,
    canZoom,
    canUndoJump,
    ready,
    annotatable,
    next,
    prev,
    goToHref,
    goToLocator,
    undoJump,
    zoomIn,
    zoomOut,
} = useReader(toRef(props, "book"));

const {
    bookmarks,
    highlights,
    selection,
    activeHighlight,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    highlightSelection,
    removeHighlight,
    dismissSelection,
    dismissActiveHighlight,
} = useAnnotations(toRef(props, "book"), locator, annotatable, ready);

const { bookActivity } = useReadingStats();
const timeRead = computed(() => {
    const activity = bookActivity.value.find((b) => b.bookId === props.book.id);
    return activity ? `${formatDuration(activity.totalSeconds)} read` : "";
});

const showDock = ref(true);
const showContents = ref(false);
const contentsTab = ref<ContentsTab>('contents');
const showQuickSettings = ref(false);
const imageViewerSrc = ref<string | null>(null);

function openContents(tab: ContentsTab = 'contents') {
    contentsTab.value = tab;
    showContents.value = true;
}

function handleImageClick(e: Event) {
    const detail = (e as CustomEvent<{ src?: string }>).detail;
    if (detail?.src) imageViewerSrc.value = detail.src;
}

const canPrev = computed(() => progress.value > 0);
const canNext = computed(() => progress.value < 100);

const { configured, syncing, triggerSync } = useSync();

function toggleDock() {
    showDock.value = !showDock.value;
}

// A page turned from the page itself puts the controls away on a phone; turned
// from the controls, they stay.
function turn(step: () => void) {
    step();
    if (!window.matchMedia?.("(min-width: 768px)").matches) showDock.value = false;
}

function onSelectToc(href: string) {
    void goToHref(href);
}

function onSelectBookmark(bookmark: BookmarkDto) {
    void goToLocator(bookmark.locator);
    showContents.value = false;
}

function onSelectHighlight(highlight: HighlightDto) {
    void goToLocator(highlight.locator);
    showContents.value = false;
}

function onHighlight() {
    void highlightSelection();
}

function onCopy() {
    const text = selection.value?.text;
    if (text && navigator.clipboard) {
        void navigator.clipboard.writeText(text);
    }
    dismissSelection();
}

function onTranslate() {
    const text = selection.value?.text.trim();
    if (text) void openExternal(translateUrl(text, translationLanguage.value));
    dismissSelection();
}

function onSearch() {
    const text = selection.value?.text.trim();
    if (text) void openExternal(googleSearchUrl(text));
    dismissSelection();
}

function onWikipedia() {
    const text = selection.value?.text.trim();
    if (text) void openExternal(wikipediaUrl(text));
    dismissSelection();
}

function onRemoveActiveHighlight() {
    const active = activeHighlight.value;
    if (active) void removeHighlight(active.highlight.id);
}

function onCopyActiveHighlight() {
    const text = activeHighlight.value?.highlight.text;
    if (text && navigator.clipboard) {
        void navigator.clipboard.writeText(text);
    }
    dismissActiveHighlight();
}

function onSearchActiveHighlight() {
    const active = activeHighlight.value;
    if (!active) return;
    void openExternal(googleSearchUrl(active.highlight.text.trim()));
    dismissActiveHighlight();
}

function onTranslateActiveHighlight() {
    const active = activeHighlight.value;
    if (!active) return;
    void openExternal(
        translateUrl(active.highlight.text.trim(), translationLanguage.value),
    );
    dismissActiveHighlight();
}

function onWikipediaActiveHighlight() {
    const active = activeHighlight.value;
    if (!active) return;
    void openExternal(wikipediaUrl(active.highlight.text.trim()));
    dismissActiveHighlight();
}

const selectionActions = computed<SelectionAction[]>(() => [
    { label: "Highlight", run: onHighlight },
    { label: "Copy", run: onCopy },
    { label: "Translate", run: onTranslate },
    { label: "Search", run: onSearch },
    { label: "Wikipedia", run: onWikipedia },
]);

const highlightActions = computed<SelectionAction[]>(() => [
    { label: "Remove", run: onRemoveActiveHighlight },
    { label: "Copy", run: onCopyActiveHighlight },
    { label: "Translate", run: onTranslateActiveHighlight },
    { label: "Search", run: onSearchActiveHighlight },
    { label: "Wikipedia", run: onWikipediaActiveHighlight },
    { label: "Dismiss", run: dismissActiveHighlight },
]);

function handleBack() {
    emit("back-to-library");
    if (configured.value && !syncing.value) {
        void triggerSync();
    }
}

const handleKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (
        target &&
        (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable)
    ) {
        return;
    }

    if (e.key === "ArrowRight") {
        turn(next);
    } else if (e.key === "ArrowLeft") {
        turn(prev);
    }
};

function handleRendererClick(e: Event) {
    if (selection.value || activeHighlight.value) {
        return;
    }
    const customEvent = e as CustomEvent<{ target: Node; x?: number }>;
    // A tap in a side turn-zone flips the page; a tap in the middle toggles the
    // dock. Zones are measured from the viewport edges, the same width the
    // settings preview shows. The renderer reports the tap's x in window space.
    const x = customEvent.detail?.x;
    if (typeof x === "number") {
        const zoneWidth = (window.innerWidth * clickZoneSize.value) / 100;
        if (x < zoneWidth) {
            turn(prev);
            return;
        }
        if (x > window.innerWidth - zoneWidth) {
            turn(next);
            return;
        }
    }
    toggleDock();
}

onMounted(() => {
    window.addEventListener("keydown", handleKeyDown);
    startSession(props.book);
});

onUnmounted(() => {
    window.removeEventListener("keydown", handleKeyDown);
    endSession();
});
</script>

<template>
    <div class="relative flex h-full w-full flex-col select-none">
        <ReaderClickZones
            :click-zone-size="clickZoneSize"
            @prev="turn(prev)"
            @next="turn(next)"
        />

        <div class="relative z-0 mx-auto flex w-full max-w-4xl flex-1 flex-col overflow-hidden select-text md:px-12">
            <ReaderHeader :book="book" />

            <!-- Renderer host: foliate-js (ePub) or pdf.js (PDF) mounts here. The
                 bottom inset is the height of the controls, held even while they
                 are hidden so showing them never covers or repaginates the page. -->
            <div class="relative flex-1 overflow-hidden">
                <div
                    ref="host"
                    data-reader-host
                    class="ease-spring absolute inset-x-0 top-0 transition-opacity duration-500"
                    :class="[
                        loading ? 'opacity-0' : 'opacity-100',
                        book.format === 'pdf'
                            ? 'bottom-[calc(8.625rem+env(safe-area-inset-bottom,0px))] md:bottom-32'
                            : 'bottom-[calc(5.875rem+env(safe-area-inset-bottom,0px))] md:bottom-24',
                    ]"
                    @renderer-click="handleRendererClick"
                    @image-click="handleImageClick"
                ></div>

                <Transition name="fade">
                    <div
                        v-if="loading"
                        class="absolute inset-0 flex flex-col items-center justify-center gap-4 select-none"
                    >
                        <TickBar class="w-32 animate-[pulse-soft_1.4s_ease-in-out_infinite]" :value="1" :count="24" tone="ink" label="Opening book" />
                        <span class="t-meta">Opening book</span>
                    </div>
                </Transition>

                <div
                    v-if="!loading && error"
                    class="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center select-none"
                >
                    <p class="text-xl font-medium">{{ error }}</p>
                    <button type="button" class="btn btn-line" @click="handleBack">Back to Library</button>
                </div>
            </div>
        </div>

        <ReaderDock
            :visible="showDock"
            :progress="progress"
            :can-prev="canPrev"
            :can-next="canNext"
            :bookmarked="isBookmarked"
            :has-toc="hasToc"
            :can-zoom="canZoom"
            :can-undo-jump="canUndoJump"
            @back="handleBack"
            @undo-jump="undoJump"
            @toc="openContents('contents')"
            @annotations="openContents('highlights')"
            @toggle-bookmark="toggleBookmark"
            @prev="prev"
            @next="next"
            @zoom-in="zoomIn"
            @zoom-out="zoomOut"
            @quick-settings="showQuickSettings = !showQuickSettings"
            @show="showDock = true"
        />

        <ReaderQuickSettings
            :visible="showQuickSettings"
            @close="showQuickSettings = false"
        />

        <ReaderImageViewer
            :src="imageViewerSrc"
            @close="imageViewerSrc = null"
        />

        <ReaderContentsPanel
            v-model:visible="showContents"
            :initial-tab="contentsTab"
            :toc-items="toc"
            :chapters="chapters"
            :chapter-href="chapterHref"
            :progression="locator?.progression ?? 0"
            :time-read="timeRead"
            :bookmarks="bookmarks"
            :highlights="highlights"
            @select-toc="onSelectToc"
            @select-bookmark="onSelectBookmark"
            @delete-bookmark="removeBookmark"
            @select-highlight="onSelectHighlight"
            @delete-highlight="removeHighlight"
        />

        <ReaderAnnotationPopover :rect="selection?.rect ?? null" :actions="selectionActions" />

        <ReaderAnnotationPopover
            :rect="activeHighlight?.rect ?? null"
            :actions="highlightActions"
        />
    </div>
</template>
