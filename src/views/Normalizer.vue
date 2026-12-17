<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-headline-large mt-10">Normalizer</h1>

        <v-expansion-panels flat expand-icon="mdi-help" collapse-icon="mdi-help" class="mt-1">
          <v-expansion-panel>
            <v-expansion-panel-title class="text-overline" style="text-transform: none; font-size: 0.8125rem; min-height: 28px; padding: 4px 24px;">Normalize a variant description.</v-expansion-panel-title>
            <v-expansion-panel-text class="bg-surface-1">
              <p class="mt-5">
                The Normalizer accepts as input an interpretable description and
                provides as primary output its canonical (<a
                  href="https://hgvs-nomenclature.org/"
                  target="_blank"
                  >HGVS</a
                >) description.
              </p>
              <h4 class="mt-5">Consequences</h4>
              <p>
                If possible, consequences at the DNA, RNA and protein levels are
                presented.
              </p>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-sheet elevation="2" class="pa-5 mt-5">
          <div class="d-flex justify-end">
            <v-menu open-on-hover content-class="elevation-2">
              <template #activator="{ props }">
                <v-btn color="blue" icon variant="plain" v-bind="props">
                  <v-icon>mdi-dots-vertical</v-icon>
                </v-btn>
              </template>

              <v-list>
                <v-list-item class="text-right">
                  <v-btn size="small" variant="text" color="primary" @click="switchMode()">{{
                    getSwitchText()
                  }}</v-btn>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
          <v-row v-if="mode == 'hgvs'" class="pt-2 pr-5 pl-5">
            <v-text-field
              ref="refInputDescriptionTextBox"
              v-model="inputDescriptionTextBox"
              class="pa-0 ma-0"
              :rules="rules"
              :label="inputDescriptionTextBoxLabel"
              :clearable="true"
              autofocus
              @keydown.enter="
                $router.push({
                  name: 'Normalizer',
                  params: { descriptionRouter: inputDescriptionTextBox },
                })
              "
            ></v-text-field>
          </v-row>

          <v-row v-if="mode == 'hgvs'" class="pl-5 pr-5 mt-2">
            <div class="examples-list">
              <span class="example-text">Examples:</span>
              <span
                v-for="(example, index) in descriptionExamples"
                :key="index"
                class="example-item"
                @click.prevent="selectDescriptionExample(index)"
                >{{ example }}</span
              >
              <v-menu transition="slide-x-transition">
                <template #activator="{ props }">
                  <span
                    class="example-link"
                    color="success"
                    v-bind="props"
                  >
                    ...
                  </span>
                </template>
                <v-list>
                  <v-list-item link>
                    <v-list-item-title
                      color="success"
                      class="example-item"
                      @click.prevent="
                        inputDescriptionTextBox =
                          'NG_012337.3(NM_003002.4):c.[53-10del;274G>T]';
                        $refs.refInputDescriptionTextBox.focus();
                      "
                      >NG_012337.3(NM_003002.4):c.[53-10del;274G>T]</v-list-item-title
                    >
                  </v-list-item>
                  <v-list-item link>
                    <v-list-item-title
                      color="success"
                      class="example-item"
                      @click.prevent="
                        inputDescriptionTextBox =
                          'NC_000011.10(NM_003002.4):c.274del';
                        $refs.refInputDescriptionTextBox.focus();
                      "
                      >NC_000011.10(NM_003002.4):c.274del</v-list-item-title
                    >
                  </v-list-item>
                  <v-list-item link>
                    <v-list-item-title
                      color="success"
                      class="example-item"
                      @click.prevent="
                        inputDescriptionTextBox = 'NG_012337.3:7124:G:T';
                        $refs.refInputDescriptionTextBox.focus();
                      "
                      >NG_012337.3:7124:G:T</v-list-item-title
                    >
                  </v-list-item>
                  <v-list-item link>
                    <v-list-item-title
                      color="success"
                      class="example-item"
                      @click.prevent="
                        inputDescriptionTextBox = 'NM_003002.4:308:1:';
                        $refs.refInputDescriptionTextBox.focus();
                      "
                      >NM_003002.4:308:1:</v-list-item-title
                    >
                  </v-list-item>
                </v-list>
              </v-menu>
            </div>
          </v-row>

          <v-row v-if="mode == 'sequence'" class="pt-2 pr-5 pl-5">
            <v-text-field
              v-model="sequence"
              class="pa-0 ma-0"
              :rules="rules"
              label="Reference Sequence"
              :clearable="true"
            ></v-text-field>
          </v-row>

          <v-row v-if="mode == 'sequence'" class="pl-5 pr-5">
            <v-text-field
              ref="refInputDescriptionTextBox"
              v-model="inputDescriptionTextBox"
              class="pa-0 ma-0"
              :rules="rules"
              label="Variants"
              :clearable="true"
            ></v-text-field>
          </v-row>

          <v-row v-if="mode == 'sequence'" class="pl-5">
            <div class="examples-list">
              <span class="example-link" @click="setSequenceExample()"
                >Example</span
              >
            </div>
          </v-row>

          <v-row class="pl-5 pb-5">
            <v-btn
              ref="normalize"
              class="mt-5"
              color="primary"
              :disabled="!valid || loadingOverlay"
              :to="{
                name: 'Normalizer',
                params: { descriptionRouter: inputDescriptionTextBox },
                query: getParams(),
              }"
            >
              Normalize
            </v-btn>
          </v-row>
        </v-sheet>

        <v-overlay contained v-model="loadingOverlay" class="align-center justify-center">
          <div class="text-center">
            <v-progress-circular :size="50" indeterminate></v-progress-circular>
            <div class="mt-5">
              <v-btn @click="cancelRequest"> Cancel </v-btn>
            </div>
          </div>
        </v-overlay>

        <v-alert
          v-if="isNormalized()"
          ref="successAlert"
          class="mt-10 mb-0"
          elevation="2"
          prominent
          rounded="0"
          :color="getNormalizedColor()"
          type="success"
        >
          <v-row align="center">
            <v-col class="grow">
              <Description
                :description="response.normalized_description"
                :tooltip="
                  response.normalized_description != inputDescription
                    ? 'Different than the input description'
                    : 'Same as the input description'
                "
                :css_class="
                  response.normalized_description != inputDescription ||
                  response.infos
                    ? 'corrected-description-link-reverse'
                    : 'ok-description-link-reverse'
                "
                :to_name="'Normalizer'"
                :to_params="{
                  descriptionRouter: response.normalized_description,
                }"
                :to_query="getParams()"
                :tag="response.tag"
              />
            </v-col>
            <v-col v-if="infoMessages()" cols="auto">
              <v-tooltip location="bottom">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon
                    variant="plain"
                    @click="showCorrections = !showCorrections"
                  >
                    <v-icon>
                      mdi-details {{ showCorrections ? "mdi-rotate-180" : "" }}
                    </v-icon>
                  </v-btn>
                </template>
                <span>{{ showCorrections ? "Hide" : "See" }} Details</span>
              </v-tooltip>
            </v-col>
          </v-row>
        </v-alert>

        <v-alert
          v-if="connectionErrors"
          prominent
          type="error"
          elevation="2"
          rounded="0"
          class="mt-10"
          icon="mdi-network-off-outline"
          color="grey-darken-4"
        >
          <v-row align="center">
            <v-col class="grow">
              {{ connectionErrors.details }}
            </v-col>
          </v-row>
        </v-alert>

        <v-alert
          v-if="response && response.errors"
          prominent
          :type="
            isIntronicPositionError() ||
            isGeneAsReferenceIdError() ||
            isChromosomeAsReferenceIdError() ||
            isSelectorOptionsError()
              ? 'warning'
              : 'error'
          "
          variant="tonal"
          border="start"
          elevation="2"
          rounded="0"
          class="mt-10 mb-0"
        >
          <v-row align="center">
            <v-col
              v-if="
                isIntronicPositionError() ||
                isGeneAsReferenceIdError() ||
                isChromosomeAsReferenceIdError() ||
                isSelectorOptionsError()
              "
              class="grow font-weight-medium"
              >Additional information is required to be able to interpret this
              description</v-col
            >
            <v-col v-else class="grow font-weight-medium"
              >Description could not be interpreted</v-col
            >
            <v-col v-if="infoMessages()" cols="auto">
              <v-tooltip location="bottom">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon
                    variant="plain"
                    @click="showCorrections = !showCorrections"
                  >
                    <v-icon>
                      mdi-details {{ showCorrections ? "mdi-rotate-180" : "" }}
                    </v-icon>
                  </v-btn>
                </template>
                <span>{{ showCorrections ? "Hide" : "See" }} Details</span>
              </v-tooltip>
            </v-col>
          </v-row>
        </v-alert>

        <v-expand-transition>
          <v-sheet
            v-if="(infoMessages() && showCorrections) || errorsEncountered()"
            elevation="2"
          >
            <v-expand-transition>
              <v-sheet
                v-if="infoMessages() && showCorrections"
                ref="refCorrections"
                class="pt-5 pr-10 pb-5 pl-10"
                color="surface-1"
              >
                <div v-if="correctionsPerformed()" class="label-overline">
                  Input Description
                </div>
                <div
                  v-if="correctionsPerformed()"
                  :class="getInputDescriptionClass()"
                >
                  {{ inputDescription }}
                </div>
                <div v-if="response.infos">
                  <div class="label-overline">Corrections / Info Messages</div>
                  <v-alert
                    v-for="(info, index) in response.infos"
                    :key="index"
                    color="info-1"
                    border-color="ink-blue"
                    rounded="0"
                    border="start"
                    class="ml-2"
                  >
                    {{ getMessage(info) }}
                    <span v-if="info.code == 'IMRNAGENOMICDIFFERENCE'"
                      ><router-link
                        class="text-decoration-none"
                        target="_blank"
                        :to="{
                          name: 'Mapper',
                          query: {
                            description: response.normalized_description,
                            reference_id: info.reference_id,
                            selector_id: info.selector_id,
                            slice_to: 'transcript',
                            not_run: false,
                          },
                        }"
                        >Check it using the Mapper tool.</router-link
                      ></span
                    >
                  </v-alert>
                </div>
                <div v-if="correctionsPerformed() && showCorrections">
                  <div class="label-overline">Corrected Description</div>
                  <div :class="getCorrectedDescriptionClass()">
                    {{ response.corrected_description }}
                  </div>
                </div>
              </v-sheet>
            </v-expand-transition>

            <IntronicPositionError
              v-if="isIntronicPositionError()"
              :error="response.errors[0]"
              :assemblies="response.errors[0].assemblies"
            />

            <GeneAsReferenceIdError
              v-if="isGeneAsReferenceIdError()"
              :error="response.errors[0]"
            />

            <ChromosomeAsReferenceIdError
              v-if="isChromosomeAsReferenceIdError()"
              :error="response.errors[0]"
            />

            <SelectorOptionsError
              v-if="isSelectorOptionsError()"
              :error="response.errors[0]"
            />

            <PartialSelectorError
              v-if="isPartialSelectorError()"
              :error="response.errors[0]"
            />

            <v-sheet
              v-if="
                !isIntronicPositionError() &&
                !isGeneAsReferenceIdError() &&
                !isChromosomeAsReferenceIdError() &&
                !isSelectorOptionsError() &&
                !isPartialSelectorError() &&
                errorsEncountered()
              "
              class="pt-10 pr-10 pb-8 pl-10"
              color="error-1"
            >
              <div>
                <v-alert
                  v-for="(error, index) in response.errors"
                  :key="index"
                  color="error"
                  variant="tonal"
                  rounded="0"
                  border="start"
                >
                  <div v-if="syntaxError()">
                    <SyntaxError :error-model="getSyntaxError()" />
                  </div>
                  <div v-else>
                    {{ getMessage(error) }}
                  </div>
                </v-alert>
              </div>
            </v-sheet>
          </v-sheet>
        </v-expand-transition>

        <v-expansion-panels
          v-if="response && get_chromosomal_descriptions()"
          rounded="0"
          class="mt-5 mb-5"
          :model-value="chromosomal_open"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Chromosomal Descriptions</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-5">
                <ChromosomalDescriptions
                  v-if="response.normalized_description"
                  :description="response.normalized_description"
                ></ChromosomalDescriptions>
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="response && (response.rna || response.protein)"
          rounded="0"
          class="mt-5 mb-5"
          :model-value="consequences_open"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Biological Information Transfer</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-5">
                <BioTransfer :response="response" />
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="showTranscripts()"
          rounded="0"
          class="mt-5 mb-5"
          :model-value="equivalent_open"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">{{ getTranscriptsPanelTitle() }}</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-5">
                <div
                  v-for="heading in currentTranscriptsHeadings"
                  :key="heading.assembly"
                  class="mb-4"
                >
                  <div class="text-subtitle-1 font-weight-medium">
                    {{ heading.label }}
                  </div>
                  <div
                    v-if="heading.releases.length"
                    class="text-body-2 text-medium-emphasis"
                  >
                    {{ releasesText(heading.releases) }}
                  </div>
                </div>
                <!-- Shifted under the assembly headings, if any. -->
                <v-sheet
                  v-for="equivalent in currentEquivalents"
                  :key="equivalent.type"
                  :class="{
                    'ml-4': currentTranscriptsHeadings.length,
                  }"
                >
                  <div class="label-overline">{{ equivalent.type }}</div>
                  <v-sheet
                    v-for="(e_d, index) in equivalent.descriptions"
                    :key="index"
                  >
                    <v-hover v-slot="{ isHovering, props }">
                      <v-sheet
                        v-bind="props"
                        :color="isHovering ? 'surface-3' : ''"
                        class="pa-2 ma-1"
                      >
                        <Description
                          v-if="
                            e_d.reference &&
                            e_d.reference.selector &&
                            e_d.reference.selector.id
                          "
                          :description="e_d.description"
                          :css_class="'ok-description-link'"
                          :to_name="'Normalizer'"
                          :to_params="{
                            descriptionRouter: e_d.description,
                          }"
                          :tag="e_d.tag"
                          :selector="e_d.reference.selector"
                        />
                        <Description
                          v-else
                          :description="e_d.description"
                          :css_class="'ok-description-link'"
                          :to_name="'Normalizer'"
                          :to_params="{
                            descriptionRouter: e_d.description,
                          }"
                          :tag="e_d.tag"
                        />
                        <!-- E.g., still in GRCh37, but not in GRCh38. -->
                        <div
                          v-if="e_d.last_annotation_release"
                          class="text-caption text-medium-emphasis ml-3"
                        >
                          <v-icon size="x-small" class="mr-1"
                            >mdi-history</v-icon
                          >{{
                            lastAnnotationReleaseText(
                              e_d.last_annotation_release,
                              e_d.annotation_releases,
                              true,
                            )
                          }}
                        </div>
                      </v-sheet>
                    </v-hover>
                    <v-divider
                      v-if="index != equivalent.descriptions.length - 1"
                    ></v-divider>
                  </v-sheet>
                </v-sheet>
                <OlderTranscripts
                  :options="olderEquivalents"
                  :current="currentEquivalents"
                />
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="showEquivalentProtein()"
          rounded="0"
          class="mt-5 mb-5"
          :model-value="equivalent_protein_open"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Equivalent Description</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-5">
                <Description
                  :description="response.equivalent_descriptions.p[0].description"
                  :css_class="'ok-description-link'"
                  :to_name="'Normalizer'"
                  :to_params="{
                    descriptionRouter:
                      response.equivalent_descriptions.p[0].description,
                  }"
                />
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="response && response.back_translated_descriptions"
          rounded="0"
          class="mt-5 mb-5"
          :model-value="back_translated_open"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Back Translated Descriptions</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-5">
                <div
                  v-for="(
                    equivalentDescription, index
                  ) in response.back_translated_descriptions"
                  :key="index"
                >
                  <router-link
                    class="ok-description-link"
                    :to="{
                      name: 'Normalizer',
                      params: { descriptionRouter: equivalentDescription },
                    }"
                    >{{ equivalentDescription }}</router-link
                  >
                </div>
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="
            response &&
            (response.supremal || response.dot || response.minimal_descriptions)
          "
          rounded="0"
          class="mt-5 mb-5"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Internals</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div v-if="response.supremal" class="pl-5">
                <div class="label-overline">Supremal variant</div>
                <div class="pl-5 pr-5">
                  <div class="label-overline">HGVS</div>
                  <Description
                    :description="response.supremal.hgvs"
                    :css_class="'ok-description-link'"
                    :to_name="'Normalizer'"
                    :to_params="{ descriptionRouter: response.supremal.hgvs }"
                    :to_query="getParams()"
                  />
                  <div class="label-overline">SPDI</div>
                  <Description
                    :description="response.supremal.spdi"
                    :css_class="'ok-description'"
                  />
                </div>
              </div>

              <div
                v-if="response.local_supremal && response.local_supremal.hgvs"
                class="pl-5"
              >
                <div class="label-overline">Local Supremal</div>
                <div class="pl-5 pr-5">
                  <Description
                    :description="response.local_supremal.hgvs"
                    :css_class="'ok-description-link'"
                    :to_name="'Normalizer'"
                    :to_params="{
                      descriptionRouter: response.local_supremal.hgvs,
                    }"
                    :to_query="getParams()"
                  />
                </div>
              </div>

              <v-expansion-panels
                v-if="response.view_local_supremal"
                multiple
                flat
                rounded="0"
                class="mt-5"
              >
                <v-expansion-panel>
                  <template #title
                    ><span class="text-uppercase text-ink-blue-grey">View Local Supremal Variants</span></template
                  >
                  <template #text>
                    <div class="text-uppercase"></div>
                    <ViewVariantsCore
                      :view="response.view_local_supremal"
                      :d_id="'local_supremal'"
                      :selector="response.selector_short"
                      :c_s_var="get_c_s_var()"
                      :c_s_seq="get_c_s_seq()"
                    />
                  </template>
                </v-expansion-panel>
              </v-expansion-panels>

              <v-expansion-panels
                v-if="response && response.dot"
                multiple
                flat
                rounded="0"
              >
                <v-expansion-panel id="dot-graph-container">
                  <template #title
                    ><span class="text-uppercase text-ink-blue-grey">Minimal Representations Graph</span></template
                  >
                  <template #text>
                    <div class="mt-5">
                      <DotGraph :dottext="response.dot" />
                    </div>
                  </template>
                </v-expansion-panel>
              </v-expansion-panels>

              <v-expansion-panels
                v-if="response && response.dot_complement"
                multiple
                flat
                rounded="0"
              >
                <v-expansion-panel id="dot-graph-container">
                  <template #title
                    ><span class="text-uppercase text-ink-blue-grey">Minimal Representations Graph Complement</span></template
                  >
                  <template #text>
                    <div class="mt-5">
                      <DotGraph :dottext="response.dot_complement" />
                    </div>
                  </template>
                </v-expansion-panel>
              </v-expansion-panels>

              <v-expansion-panels
                v-if="response && response.minimal_descriptions"
                multiple
                flat
                rounded="0"
              >
                <v-expansion-panel>
                  <template #title
                    ><span class="text-uppercase text-ink-blue-grey">{{ minimalTitle() }}</span></template
                  >
                  <template #text>
                    <div class="pt-5">
                      <div
                        v-for="(
                          minimal_description, index
                        ) in response.minimal_descriptions"
                        :key="index"
                      >
                        <Description
                          :description="minimal_description"
                          :css_class="'ok-description-link'"
                          :to_name="'Normalizer'"
                          :to_params="{ descriptionRouter: minimal_description }"
                          :to_query="getParams()"
                        />
                      </div>
                    </div>
                  </template>
                </v-expansion-panel>
              </v-expansion-panels>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="showReferenceInformation()"
          rounded="0"
          class="mt-5 mb-5"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Reference Sequence Information</v-expansion-panel-title>
            <v-expansion-panel-text>
              <ReferenceInformation :model="response.corrected_model" />
              <SelectorShort
                v-if="response && response.selector_short"
                :selector="response.selector_short"
              />
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="
            response &&
            response.normalized_description &&
            response.normalized_model &&
            response.normalized_model.reference &&
            !['p'].includes(response.normalized_model.coordinate_system)
          "
          rounded="0"
          class="mt-5 mb-5"
          :model-value="related_open"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Related reference sequences</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-5">
                <Related :normalized_response="response" />
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="
            response &&
            response.normalized_description &&
            response.normalized_model
          "
          rounded="0"
          class="mt-5 mb-5"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">View Variants Sequence Overview</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-2 pb-2">
                <ViewVariants
                  :description="response.normalized_description"
                  :only_variants="response.only_variants"
                  :sequence="response.sequence"
                  :d_type="'normalized'"
                  :selector="response.selector_short"
                  :c_s_var="get_c_s_var()"
                  :c_s_seq="get_c_s_seq()"
                />
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels v-if="response" flat class="mt-10 mb-10">
          <v-expansion-panel>
            <template #title>Raw Response</template>
            <template #text>
              <JsonPretty :summary="response" />
            </template>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { defineAsyncComponent } from "vue";
import MutalyzerService from "../services/MutalyzerService.js";
import JsonPretty from "../components/JsonPretty.vue";
import BioTransfer from "../components/BioTransfer.vue";
import SelectorShort from "../components/SelectorShort.vue";
import SyntaxError from "../components/SyntaxError.vue";
import ReferenceInformation from "../components/ReferenceInformation.vue";
import Related from "../components/Related.vue";
import ViewVariants from "../components/ViewVariants.vue";
import ViewVariantsCore from "../components/ViewVariantsCore.vue";
import Description from "../components/Description.vue";
import ChromosomalDescriptions from "../components/ChromosomalDescriptions.vue";
import GeneAsReferenceIdError from "../components/GeneAsReferenceIdError.vue";
import ChromosomeAsReferenceIdError from "../components/ChromosomeAsReferenceIdError.vue";
import SelectorOptionsError from "../components/SelectorOptionsError.vue";
import IntronicPositionError from "../components/IntronicPositionError.vue";
import PartialSelectorError from "../components/PartialSelectorError.vue";
import OlderTranscripts from "../components/OlderTranscripts.vue";
import annotationRelease from "../mixins/annotationRelease.js";

export default {
  components: {
    JsonPretty,
    SelectorShort,
    BioTransfer,
    SyntaxError,
    ReferenceInformation,
    Related,
    ViewVariants,
    ViewVariantsCore,
    Description,
    ChromosomalDescriptions,
    // Graphviz is large: load it when a graph is first shown.
    DotGraph: defineAsyncComponent(() => import("../components/DotGraph.vue")),
    GeneAsReferenceIdError,
    ChromosomeAsReferenceIdError,
    SelectorOptionsError,
    IntronicPositionError,
    PartialSelectorError,
    OlderTranscripts,
  },
  mixins: [annotationRelease],
  props: ["descriptionRouter"],
  data: () => ({
    valid: true,
    inputDescriptionTextBox: null,
    rules: [(value) => !!value || "Required."],
    inputDescriptionTextBoxLabel: "HGVS Description",
    descriptionExamples: [
      "NG_012337.3(NM_003002.4):c.274G>T",
      "NC_000011.10:g.112088970del",
      "GRCh38(chr11):g.112088970del",
    ],
    loadingOverlay: false,
    inputDescription: null, // The description for which the most recent call was sent.
    response: null,
    currentController: null, // AbortController for the in-flight request.
    currentRequestId: 0, // Increasing id for each request.
    canceledRequestIds: new Set(), // Canceled request ids.
    connectionErrors: null,
    showCorrections: false,
    sequence: null,
    only_variants: false,
    mode: "hgvs",
    chromosomal_open: 1,
    equivalent_open: 1,
    equivalent_protein_open: 0,
    related_open: null,
    consequences_open: 1,
    back_translated_open: 1,
    expandedAssemblies: {},
  }),
  computed: {
    currentEquivalents() {
      return this.getEquivalentDescriptions(
        this.response.equivalent_descriptions,
      );
    },
    olderEquivalents() {
      return this.getEquivalentDescriptions(
        this.response.equivalent_descriptions,
        true,
      );
    },
    currentTranscriptsHeadings() {
      // E.g., [{assembly: "GRCh38", releases: ["RS_2026_11"]}], newest assembly first.
      return this.currentReleases(
        this.currentEquivalents.flatMap((e) => e.descriptions),
      );
    },
  },
  watch: {
    $route() {
      this.run();
    },
  },
  created: function () {
    this.run();
  },
  beforeUnmount() {
    try {
      this.currentController?.abort();
    } catch (e) {
      /* empty */
    }
  },
  methods: {
    run: function () {
      this.setRouterParams();
      this.normalize();
    },
    setRouterParams: function () {
      if (
        this.descriptionRouter &&
        this.descriptionRouter.length !== 0 &&
        !this.$route.query.only_variants &&
        !this.$route.query.sequence
      ) {
        this.inputDescriptionTextBox = this.descriptionRouter;
        this.mode = "hgvs";
      } else if (
        this.descriptionRouter &&
        this.descriptionRouter.length !== 0 &&
        this.$route.query.only_variants &&
        this.$route.query.sequence &&
        this.$route.query.sequence.length !== 0
      ) {
        this.inputDescriptionTextBox = this.descriptionRouter;
        this.only_variants = this.$route.query.only_variants;
        this.sequence = this.$route.query.sequence;
        this.mode = "sequence";
      } else if (
        !this.descriptionRouter &&
        !this.$route.query.only_variants &&
        !this.$route.query.sequence
      ) {
        this.mode = "hgvs";
      } else {
        this.$router.push({
          name: "Normalizer",
        });
      }
    },
    normalize: function () {
      if (this.mode == "hgvs") {
        this.normalizeHgvs();
      } else if (this.mode == "sequence") {
        this.normalizeSequence();
      }
    },
    normalizeHgvs: function () {
      if (this.inputDescriptionTextBox !== null) {
        this.prepareForRequest();
        const reqId = this.currentRequestId;
        MutalyzerService.normalizeHgvs(this.inputDescriptionTextBox, {
          signal: this.currentController.signal,
        })
          .then((res) => this.safeHandleSuccess(reqId, res))
          .catch((err) => this.safeHandleError(reqId, err));
      }
    },
    prepareForRequest: function () {
      this.loadingOverlay = true;
      this.inputDescription = null;
      this.response = null;
      this.connectionErrors = null;
      this.showCorrections = false;
      this.inputDescriptionTextBox = this.inputDescriptionTextBox.trim();

      // Reset panel states
      this.equivalent_open = 1;
      this.consequences_open = 1;
      this.chromosomal_open = 1;
      this.back_translated_open = 1;

      // cancellation setup
      this.canceledRequestIds.clear();
      this.currentController?.abort();
      this.currentController = new AbortController();
      this.currentRequestId += 1;
    },
    cancelRequest() {
      // mark current as canceled and abort the network call
      this.canceledRequestIds.add(this.currentRequestId);
      try {
        this.currentController?.abort();
      } catch (e) {
        /* empty */
      }
      this.loadingOverlay = false;
    },

    safeHandleSuccess(reqId, response) {
      if (this.canceledRequestIds.has(reqId)) return; // ignore late success
      this.handleSuccess(response);
    },

    safeHandleError(reqId, error) {
      if (
        error?.name === "CanceledError" ||
        error?.message === "canceled" ||
        error?.code === "ERR_CANCELED" ||
        this.canceledRequestIds.has(reqId)
      ) {
        return;
      }
      this.handleError(error);
    },
    handleSuccess: function (response) {
      if (response.data) {
        this.loadingOverlay = false;
        this.connectionErrors = null;
        this.response = response.data;
        this.inputDescription = this.inputDescriptionTextBox;
        if (this.isNormalized()) {
          this.$nextTick(() => {
            this.$refs.successAlert.$el.scrollIntoView({ behavior: 'smooth' });
          });
          this.openPanels();
        }
      }
    },
    handleError: function (error) {
      if (error.response) {
        if (
          error.response.status === 422 &&
          error.response.data &&
          error.response.data.custom
        ) {
          let errors = error.response.data.custom.errors;
          if (
            errors.length === 1 &&
            (errors[0].code === "ESYNTAXUEOF" ||
              errors[0].code === "ESYNTAXUC") &&
            this.seemsSpdiFormat(this.inputDescriptionTextBox)
          ) {
            // Keep loadingOverlay on - we're still processing
            this.spdiToHgvs(error.response.data.custom);
          } else {
            this.loadingOverlay = false;
            this.response = error.response.data.custom;
            this.inputDescription = this.inputDescriptionTextBox;
          }
        } else if (error.response.status === 504) {
          this.loadingOverlay = false;
          this.connectionErrors = {
            details:
              "Operation Timeout: This normalization appears too resource-intensive for the server. We recommend using a local installation.",
          };
        } else {
          this.loadingOverlay = false;
          this.connectionErrors = {
            details:
              "Internal Server Error: An unexpected error occurred. Please contact us if you think that the description should be processed.",
          };
        }
      } else if (error.request) {
        this.loadingOverlay = false;
        this.connectionErrors = {
          details:
            "Internal Server Error: An unexpected error occurred. Please contact us if you think that the description should be processed.",
        };
      } else {
        this.loadingOverlay = false;
        this.connectionErrors = {
          details:
            "Internal Server Error: An unexpected error occurred. Please contact us if you think that the description should be processed.",
        };
      }
    },
    normalizeSequence: function () {
      if (this.inputDescriptionTextBox !== null) {
        this.prepareForRequest();
        const reqId = this.currentRequestId;
        MutalyzerService.normalizeSequence(
          this.inputDescriptionTextBox,
          this.getParams(),
          { signal: this.currentController.signal },
        )
          .then((res) => this.safeHandleSuccess(reqId, res))
          .catch((err) => this.safeHandleError(reqId, err));
      }
    },
    spdiToHgvs: function (hgvs_error) {
      if (this.inputDescriptionTextBox !== null) {
        const reqId = this.currentRequestId;
        MutalyzerService.spdiConverter(this.inputDescriptionTextBox, {
          signal: this.currentController?.signal,
        })
          .then((response) => {
            if (this.canceledRequestIds.has(reqId)) return;
            if (response.data.normalized_description) {
              return MutalyzerService.normalizeHgvs(
                response.data.normalized_description,
                { signal: this.currentController?.signal },
              ).then((res) => this.safeHandleSuccess(reqId, res));
            }
          })
          .catch((err) => {
            if (
              err?.name === "CanceledError" ||
              err?.code === "ERR_CANCELED" ||
              err?.message === "canceled" ||
              this.canceledRequestIds.has(reqId)
            ) {
              return;
            }
            this.loadingOverlay = false;
            this.response = hgvs_error;
          });
      }
    },
    isNormalized: function () {
      if (this.response && this.response.normalized_description) {
        return true;
      } else {
        return false;
      }
    },
    getNormalizedColor: function () {
      if (this.isNormalized()) {
        if (
          this.response.normalized_description == this.inputDescription &&
          !this.response.infos
        ) {
          return "success";
        } else {
          return "info";
        }
      }
    },
    correctionsPerformed: function () {
      return (
        this.response &&
        this.response.corrected_description &&
        this.response.corrected_description != this.inputDescription
      );
    },
    infoMessages: function () {
      return this.response && this.response.infos;
    },
    isIntronicPositionError: function () {
      if (this.response && this.response.errors) {
        let errors = this.response.errors;
        if (
          errors.length === 1 &&
          errors[0].code === "EINTRONIC" &&
          errors[0].options
        ) {
          return true;
        }
      }
      return false;
    },
    isGeneAsReferenceIdError: function () {
      if (this.response && this.response.errors) {
        let errors = this.response.errors;
        if (
          errors.length === 1 &&
          errors[0].code === "EGENEASREFERENCEID" &&
          errors[0].options
        ) {
          return true;
        }
      }
      return false;
    },
    isChromosomeAsReferenceIdError: function () {
      if (this.response && this.response.errors) {
        let errors = this.response.errors;
        if (
          errors.length === 1 &&
          errors[0].code === "ECHROMOSOMEASREFERENCEID" &&
          errors[0].options
        ) {
          return true;
        }
      }
      return false;
    },
    isPartialSelectorError: function () {
      if (this.response && this.response.errors) {
        let errors = this.response.errors;
        if (
          errors.length === 1 &&
          errors[0].code === "EPARTIALSELECTOR" &&
          errors[0].options &&
          errors[0].options.length
        ) {
          return true;
        }
      }
      return false;
    },
    isSelectorOptionsError: function () {
      if (this.response && this.response.errors) {
        let errors = this.response.errors;
        if (
          errors.length === 1 &&
          errors[0].code === "ESELECTOROPTIONS" &&
          errors[0].options
        ) {
          return true;
        }
      }
      return false;
    },
    getSortedOptions(options) {
      if (!options) return [];

      return [...options].sort((a, b) => {
        if (a.tag && !b.tag) return -1;
        if (!a.tag && b.tag) return 1;

        if (a.description > b.description) return -1;
        if (a.description < b.description) return 1;

        return 0;
      });
    },
    syntaxError: function () {
      if (this.getSyntaxError()) {
        return true;
      } else {
        return false;
      }
    },
    getSyntaxError: function () {
      if (this.response && this.response.errors) {
        let errors = this.response.errors;
        if (
          (errors.length === 1 && errors[0].code === "ESYNTAXUEOF") ||
          errors[0].code === "ESYNTAXUC"
        ) {
          return errors[0];
        }
      }
    },
    errorsEncountered: function () {
      if (this.response && this.response.errors) {
        return true;
      } else {
        return false;
      }
    },
    getMessage: function (message) {
      if (message.details) {
        if (Array.isArray(message.options)) {
          return (
            message.details +
            " Choose from: " +
            message.options.join(", ") +
            "."
          );
        }
        return message.details;
      }
      return message;
    },
    getInputDescriptionClass: function () {
      if (this.response) {
        if (
          this.response.normalized_description &&
          this.response.normalized_description == this.inputDescription
        ) {
          return "ok-description";
        } else if (
          this.response.corrected_description &&
          this.response.corrected_description == this.inputDescription
        ) {
          return "normalized-description";
        } else if (
          this.response.corrected_description &&
          !this.response.errors
        ) {
          return "corrected-description";
        } else {
          return "error-description";
        }
      }
    },
    getCorrectedDescriptionClass: function () {
      if (this.response) {
        if (
          this.response.normalized_description &&
          this.response.corrected_description &&
          this.response.normalized_description ==
            this.response.corrected_description
        ) {
          return "ok-description";
        } else if (
          this.response.normalized_description &&
          this.response.corrected_description &&
          this.response.normalized_description != this.inputDescription
        ) {
          return "corrected-description";
        } else if (
          this.response.corrected_description &&
          this.response.errors
        ) {
          return "error-description";
        } else {
          return "description";
        }
      }
    },
    showReferenceInformation() {
      if (
        this.response &&
        this.response.corrected_description &&
        !this.response.only_variants
      ) {
        if (this.response.errors) {
          for (let error of this.response.errors) {
            if (
              error.code &&
              (error.code == "ERETR" ||
                error.code == "EGENEASREFERENCEID" ||
                error.code == "ECHROMOSOMEASREFERENCEID" ||
                error.code == "ENOTINASSEMBLY")
            ) {
              return false;
            }
          }
        }
        return true;
      } else {
        return false;
      }
    },
    reset: function () {
      this.inputDescriptionTextBox = null;
      this.only_variants = false;
      this.sequence = null;
      this.response = null;
    },
    switchMode: function () {
      if (this.mode == "sequence") {
        this.mode = "hgvs";
        this.reset();
        if (this.$route.query.descriptionRouter) {
          this.$router.push({
            name: "Normalizer",
          });
        }
      } else if (this.mode == "hgvs") {
        this.mode = "sequence";
        this.reset();
      }
    },
    getSwitchText: function () {
      if (this.mode == "hgvs") {
        return "Switch to sequence mode";
      } else if (this.mode == "sequence") {
        return "Switch to HGVS mode";
      }
    },
    getParams: function () {
      if (this.mode == "hgvs") {
        return {};
      } else if (this.mode == "sequence") {
        return {
          only_variants: true,
          sequence: this.sequence,
        };
      }
    },
    getEquivalentDescriptions: function (equivalent, older = false) {
      // The current ones, or only those in older NCBI annotation releases (e.g., NM_003002.3).
      var c_s_mapping = {
        c: "Coding",
        n: "Noncoding",
      };
      var c_s_l = [];
      for (let c_s in c_s_mapping) {
        if (equivalent[c_s]) {
          let descriptions = [];
          for (let d in equivalent[c_s]) {
            if (this.isOlder(equivalent[c_s][d]) === older) {
              descriptions.push(equivalent[c_s][d]);
            }
          }
          if (!descriptions.length) continue;
          c_s_l.push({
            type: c_s_mapping[c_s],
            descriptions: this.sortedEquivalent(descriptions),
          });
        }
      }
      return c_s_l;
    },
    sortedEquivalent: function (descriptions) {
      const sorted = [...descriptions].sort((a, b) => {
        if (a.tag && !b.tag) return -1;
        if (!a.tag && b.tag) return 1;
        if (a.description > b.description) return -1;
        if (a.description < b.description) return 1;
      });
      return sorted;
    },
    setSequenceExample: function () {
      this.inputDescriptionTextBox = "2del";
      this.sequence = "ATTAAC";
    },
    selectDescriptionExample: function (i) {
      this.inputDescriptionTextBox = this.descriptionExamples[i];
      this.$refs.refInputDescriptionTextBox.focus();
    },
    openPanels: function () {
      if (
        this.response &&
        this.response.normalized_model &&
        (this.response.normalized_model.coordinate_system == "c" ||
          this.response.normalized_model.coordinate_system == "n" ||
          this.response.normalized_model.coordinate_system == "r")
      ) {
        this.consequences_open = 0;
      }
      if (
        this.response &&
        this.response.normalized_model &&
        this.response.normalized_model.coordinate_system == "p" &&
        this.response.back_translated_descriptions
      ) {
        this.back_translated_open = 0;
      }
      if (this.showTranscripts() && !this.showBioTransfer()) {
        this.equivalent_open = 0;
      }
    },
    showTranscripts: function () {
      if (this.response && this.response.equivalent_descriptions) {
        for (let c_s in this.response.equivalent_descriptions) {
          if (c_s == "c" || c_s == "n") {
            return true;
          }
        }
      }
      return false;
    },
    showEquivalentProtein: function () {
      if (this.response && this.response.equivalent_descriptions) {
        for (let c_s in this.response.equivalent_descriptions) {
          if (c_s == "p") {
            return true;
          }
        }
      }
      return false;
    },
    get_c_s_var: function () {
      if (
        this.response &&
        this.response.normalized_model &&
        this.response.normalized_model.coordinate_system
      ) {
        return this.response.normalized_model.coordinate_system + ".";
      }
      return null;
    },
    get_c_s_seq: function () {
      if (this.response && this.response.equivalent_descriptions) {
        for (let c_s in this.response.equivalent_descriptions) {
          if (c_s == "g") {
            return "g.";
          }
        }
      }
      return null;
    },
    get_chromosomal_descriptions: function () {
      if (!this.response) {
        return false;
      }

      if (this.response.infos) {
        for (var i = 0; i < this.response.infos.length; i++) {
          var info = this.response.infos[i];
          if (info.code && info.code === "IMRNAGENOMICTIP") {
            return true;
          }
        }
      }

      if (
        this.response.normalized_model &&
        this.response.normalized_model.reference &&
        this.response.normalized_model.reference.id &&
        this.response.normalized_model.reference.id.indexOf("NG_") === 0 &&
        this.response.normalized_model.reference.selector &&
        this.response.normalized_model.reference.selector.id &&
        (this.response.normalized_model.reference.selector.id.indexOf("NM_") ===
          0 ||
          this.response.normalized_model.reference.selector.id.indexOf(
            "NR_"
          ) === 0)
      ) {
        return true;
      }

      // Non-coding transcripts (no IMRNAGENOMICTIP info for these).
      if (
        this.response.normalized_model &&
        this.response.normalized_model.coordinate_system == "n" &&
        this.response.normalized_model.reference &&
        this.response.normalized_model.reference.id &&
        (this.response.normalized_model.reference.id.indexOf("NR_") === 0 ||
          this.response.normalized_model.reference.id.indexOf("XR_") === 0)
      ) {
        return true;
      }

      return false;
    },
    hasInputTranscript: function () {
      if (
        this.response &&
        this.response.normalized_model &&
        this.response.normalized_model.reference &&
        this.response.normalized_model.reference.selector &&
        this.response.normalized_model.reference.selector.id
      ) {
        return true;
      }
      return false;
    },

    getTranscriptsPanelTitle: function () {
      return this.hasInputTranscript()
        ? "Other Annotated Transcripts"
        : "Annotated Transcripts";
    },
    seemsSpdiFormat: function (input) {
      // SPDI has exactly 4 parts: sequence:position:deleted:inserted
      // Basic validation:
      // - first part (sequence) should not be empty
      // - second part (position) should be a number
      if (!input || typeof input !== "string") {
        return false;
      }
      var parts = input.split(":");
      if (parts.length !== 4) {
        return false;
      }
      var sequence = parts[0];
      var position = parts[1];
      if (!sequence || sequence.length === 0) {
        return false;
      }
      if (!/^\d+$/.test(position)) {
        return false;
      }
      return true;
    },
    showBioTransfer: function () {
      return (
        this.response &&
        (this.response.rna || this.response.protein) &&
        this.hasInputTranscript()
      );
    },
    minimalTitle: function () {
      if (
        this.response &&
        this.response.minimal_descriptions &&
        this.response.minimal_descriptions.length === 1
      ) {
        return "Minimal Representation";
      }
      return "Minimal Representations";
    },
  },
};
</script>

<style scoped src="../assets/main.css"></style>
