import React, {useEffect, useState} from 'react';
import {BackHandler} from 'react-native';

import {

  StyleSheet,

  Text,

  View,

  Pressable,

  ScrollView,

} from 'react-native';

import {TVFocusGuideView} from '@amazon-devices/react-native-kepler';

import {
  getWatchWiseRecommendation,
  getGroupWatchWiseRecommendation,
} from './watchWiseApi';

type Option = {

  id: string;

  label: string;

  icon: string;

};

type Recommendation = {

  title: string;

  match: string;

  description: string;

  tags: string[];

  individualScores: number[];

  preferences: string[];

};

const viewers: Option[] = [

  {id: 'me', label: 'ME', icon: '👤'},

  {id: 'family', label: 'FAMILY', icon: '👨‍👩‍👧'},

  {id: 'friends', label: 'FRIENDS', icon: '👥'},

];

const vibes: Option[] = [

  {id: 'funny', label: 'FUNNY', icon: '😂'},

  {id: 'action', label: 'ACTION', icon: '⚡'},

  {id: 'relax', label: 'RELAX', icon: '🌿'},

];

const times: Option[] = [

  {id: '20', label: '20 MIN', icon: '⏱️'},

  {id: '40', label: '40 MIN', icon: '🕒'},

  {id: '60', label: '1 HOUR', icon: '🍿'},

];

const getGroupRecommendation = (

  first: string,

  second: string,

  third: string,

): Recommendation => {

  const preferences = [first, second, third];

  const counts = {

    funny: preferences.filter(v => v === 'funny').length,

    action: preferences.filter(v => v === 'action').length,

    relax: preferences.filter(v => v === 'relax').length,

  };

  const majorityVibe =

    counts.funny >= 2 ? 'funny' :

    counts.action >= 2 ? 'action' :

    counts.relax >= 2 ? 'relax' :

    'balanced';

  const movieByVibe: Record<string, string> = {

    funny: 'THE MITCHELLS VS. THE MACHINES',

    action: 'SPIDER-MAN: INTO THE SPIDER-VERSE',

    relax: 'PADDINGTON',

    balanced: 'ENCANTO',

  };

  const tagsByVibe: Record<string, string[]> = {

    funny: ['GROUP PICK', 'FUNNY', 'FAMILY'],

    action: ['GROUP PICK', 'ACTION', 'ADVENTURE'],

    relax: ['GROUP PICK', 'RELAX', 'FAMILY'],

    balanced: ['GROUP PICK', 'BALANCED', 'FAMILY'],

  };

  const compatibility: Record<string, Record<string, number>> = {

    funny: { funny: 96, action: 78, relax: 82 },

    action: { funny: 78, action: 96, relax: 64 },

    relax: { funny: 82, action: 64, relax: 95 },

    balanced: { funny: 84, action: 84, relax: 84 },

  };

  const individualScores = preferences.map(preference =>

    compatibility[majorityVibe][preference] ?? 84,

  );

  const groupScore = Math.round(

    individualScores.reduce((total, score) => total + score, 0) /

      individualScores.length,

  );

  const uniqueVibes = new Set(preferences).size;

  const description =

    uniqueVibes === 1

      ? `Everyone chose ${preferences[0].toUpperCase()}, so this pick closely matches the whole group's shared mood.`

      : majorityVibe === 'balanced'

        ? 'Everyone chose a different mood, so WatchWise selected a balanced family-friendly option as a compromise.'

        : `Most of the group chose ${majorityVibe.toUpperCase()}. This pick follows that shared preference while offering something the other viewers may also enjoy.`;

  return {

    title: movieByVibe[majorityVibe],

    match: `${groupScore}%`,

    description,

    tags: tagsByVibe[majorityVibe],

    individualScores,

    preferences,

  };

};

type OptionCardProps = {

  option: Option;

  selected: boolean;

  onPress: () => void;

  preferred?: boolean;

};

const OptionCard = ({

  option,

  selected,

  onPress,

  preferred = false,

}: OptionCardProps) => {

  const [focused, setFocused] = useState(false);

  return (

    <Pressable

      focusable={true}

      hasTVPreferredFocus={preferred}

      onPress={onPress}

      onFocus={() => setFocused(true)}

      onBlur={() => setFocused(false)}

      style={[

        styles.optionCard,

        selected && styles.optionCardSelected,

        focused && styles.optionCardFocused,

      ]}>

      <View

        style={[

          styles.iconCircle,

          selected && styles.iconCircleSelected,

        ]}>

        <Text style={styles.iconText}>{option.icon}</Text>

      </View>

      <Text

        style={[

          styles.optionText,

          selected && styles.optionTextSelected,

        ]}>

        {option.label}

      </Text>

      {selected && <View style={styles.selectedIndicator} />}

    </Pressable>

  );

};

type ActionButtonProps = {

  title: string;

  primary?: boolean;

  onPress: () => void;

};

const ActionButton = ({

  title,

  primary = false,

  onPress,

}: ActionButtonProps) => {

  const [focused, setFocused] = useState(false);

  return (

    <Pressable

      focusable={true}

      onPress={onPress}

      onFocus={() => setFocused(true)}

      onBlur={() => setFocused(false)}

      style={[

        styles.actionButton,

        primary && styles.primaryActionButton,

        focused && styles.actionButtonFocused,

      ]}>

      <Text style={styles.actionButtonText}>{title}</Text>

    </Pressable>

  );

};

const GroupVibeCard = ({

  vibe,

  selected,

  onPress,

  preferred = false,

}: {

  vibe: Option;

  selected: boolean;

  onPress: () => void;

  preferred?: boolean;

}) => {

  const [focused, setFocused] = useState(false);

  return (

    <Pressable

      focusable={true}

      hasTVPreferredFocus={preferred}

      onPress={onPress}

      onFocus={() => setFocused(true)}

      onBlur={() => setFocused(false)}

      style={[

        styles.groupVibeCard,

        selected && styles.groupVibeCardSelected,

        focused && styles.groupVibeCardFocused,

      ]}>

      <Text style={styles.groupVibeIcon}>{vibe.icon}</Text>

      <Text

        style={[

          styles.groupVibeText,

          selected && styles.groupVibeTextSelected,

        ]}>

        {vibe.label}

      </Text>

    </Pressable>

  );

};

export const App = () => {
  const [watchInfoTitle, setWatchInfoTitle] = useState('');
  const [watchInfoOrigin, setWatchInfoOrigin] = useState<'recommendation' | 'groupResult'>('recommendation');

  const [apiLoading, setApiLoading] = useState(false);

  const [apiError, setApiError] = useState('');

  const [apiRecommendation, setApiRecommendation] = useState<{

    title: string;

    matchScore: number;

    reason: string;

  } | null>(null);

  const [viewer, setViewer] = useState('family');

  const [vibe, setVibe] = useState('funny');

  const [time, setTime] = useState('40');

  const [screen, setScreen] = useState<

    'home' | 'recommendation' | 'group' | 'groupResult' | 'watchInfo'

  >('home');
 

  const [groupStep, setGroupStep] = useState(1);
  const [groupApiTitle, setGroupApiTitle] = useState<string | null>(null);

  const [personOneVibe, setPersonOneVibe] = useState('funny');

  const [personTwoVibe, setPersonTwoVibe] = useState('action');

  const [personThreeVibe, setPersonThreeVibe] = useState('relax');
  useEffect(() => {
  const backSubscription = BackHandler.addEventListener(
    'hardwareBackPress',
    () => {
      if (screen === 'watchInfo') {
        setScreen(watchInfoOrigin);
        return true;
      }

      if (screen === 'recommendation') {
          setScreen('home');
          return true;
        }

        if (screen === 'group') {
          if (groupStep === 3) {
            setGroupStep(2);
          } else if (groupStep === 2) {
            setGroupStep(1);
          } else {
            setScreen('home');
          }
          return true;
}

      if (screen === 'groupResult') {
        setScreen('group');
        setGroupStep(3);
        return true;
      }

      if (screen === 'home') {
        return false;
      }

      return false;
    },
  );

  return () => backSubscription.remove();
}, [screen, watchInfoOrigin, groupStep]);

  const displayedRecommendation: Omit<

  Recommendation,

  'individualScores' | 'preferences'

> = apiRecommendation

    ? {

        title: apiRecommendation.title.toUpperCase(),

        match: `${apiRecommendation.matchScore}%`,

        description: apiRecommendation.reason,

        tags: [

          vibe.toUpperCase(),

          `${time === '60' ? '🍿 1 HOUR' : `⏱️ ${time} MIN`}`,

        

        ],

      }

    : {

        title: 'BACKEND RECOMMENDATION UNAVAILABLE',

        match: '--',

        description:

          apiError || 'No recommendation has been received from the backend.',

        tags: ['BACKEND ONLY'],

      };

  const groupRecommendation = getGroupRecommendation(

    personOneVibe,

    personTwoVibe,

    personThreeVibe,

  );

  const startGroupBlend = () => {

    setGroupStep(1);

    setScreen('group');

  };

  
const nextGroupPerson = async () => {
  if (groupStep === 1) {
    setGroupStep(2);
    return;
  }

  if (groupStep === 2) {
    setGroupStep(3);
    return;
  }

  try {
    setGroupApiTitle(null);

    const result = await getGroupWatchWiseRecommendation(
      personOneVibe,
      personTwoVibe,
      personThreeVibe,
    );

    console.log('WatchWise: Group backend response', result);

    setGroupApiTitle(
      typeof result.title === 'string' ? result.title : null,
    );

    setScreen('groupResult');
  } catch (error) {
    console.error('WatchWise: Group recommendation failed', error);
    setScreen('groupResult');
  }
};


  const backHome = () => {

    setScreen('home');

  };

  const backToGroup = () => {

    setGroupStep(1);

    setScreen('group');

  };

  const findMyWatch = async () => {

    if (apiLoading) {

      return;

    }

    setApiLoading(true);

    setApiError('');

    setApiRecommendation(null);

    console.log('WatchWise: FIND MY WATCH pressed');

    try {

      const result = await getWatchWiseRecommendation({

        vibe,

        runtime: Number(time),

      });

      console.log('WatchWise: Backend recommendation received in App', result);

      setApiRecommendation({

        title: result.title,

        matchScore: result.matchScore,

        reason: result.reason,

      });

      setScreen('recommendation');

    } catch (error) {

      const message = error instanceof Error ? error.message : String(error);

      console.error('WatchWise: API request failed in App', message);

      setApiRecommendation(null);

      setApiError(`WatchWise error: ${message}`);

      setScreen('home');

    } finally {

      setApiLoading(false);

    }

  };

  const backToFilters = () => {

    setScreen('home');

  };

  const useVoice = () => {

    console.log('WatchWise voice button selected');

  };

  if (screen === 'recommendation') {

    return (

      <View style={styles.screen}>

        <ScrollView

          style={styles.scroll}

          contentContainerStyle={styles.recommendationContent}

          showsVerticalScrollIndicator={false}>

          <Header status="MATCH FOUND" />

          <View style={styles.recommendationLayout}>

            <View style={styles.moviePanel}>

              <Text style={styles.recommendationEyebrow}>

                YOUR WATCHWISE PICK

              </Text>

              <Text style={styles.recommendationTitle}>

                {displayedRecommendation.title}

              </Text>

              <Text style={styles.recommendationDescription}>

                {displayedRecommendation.description}

              </Text>

              <View style={styles.tagRow}>

                {displayedRecommendation.tags.map(tag => (

                  <View key={tag} style={styles.tag}>

                    <Text style={styles.tagText}>{tag}</Text>

                  </View>

                ))}

              </View>

            </View>

            <View style={styles.matchPanel}>

              <Text style={styles.matchSmallTitle}>MATCH SCORE</Text>

              <View style={styles.matchCircle}>

                <Text style={styles.matchNumber}>

                  {displayedRecommendation.match}

                </Text>

                <Text style={styles.matchLabel}>MATCH</Text>

              </View>

              <Text style={styles.matchCaption}>BEST FIT</Text>

            </View>

          </View>

          <View style={styles.reasonBox}>

            <View style={styles.reasonHeader}>

              <View style={styles.reasonDot} />

              <Text style={styles.reasonTitle}>

                WHY THIS MATCH?

              </Text>

            </View>

            <Text style={styles.reasonText}>

              {displayedRecommendation.description}

            </Text>

            <View style={styles.reasonGrid}>

              <View style={styles.reasonItem}>

                <Text style={styles.reasonLabel}>👥 WHO IS WATCHING</Text>

                <Text style={styles.reasonValue}>

                  {viewer === 'me' ? '👤 JUST ME' : viewer === 'family' ? '👨‍👩‍👧 FAMILY' : '👥 FRIENDS'}

                </Text>

              </View>

              <View style={styles.reasonItem}>

                <Text style={styles.reasonLabel}>🎭 YOUR VIBE</Text>

                <Text style={styles.reasonValue}>

                  {vibe === 'funny' ? '😂 FUNNY' : vibe === 'action' ? '⚡ ACTION' : '🌿 RELAX'}

                </Text>

              </View>

              <View style={styles.reasonItem}>

                <Text style={styles.reasonLabel}>⏱️ YOUR TIME</Text>

                <Text style={styles.reasonValue}>

                  {time === '60' ? '🍿 1 HOUR' : `⏱️ ${time} MIN`}

                </Text>

              </View>

            </View>

          </View>

          <TVFocusGuideView style={styles.recommendationButtons}>

            <ActionButton

              title="CHANGE CHOICES"

              onPress={backToFilters}

            />

           <ActionButton
                title="WATCH NOW"
                primary={true}
                onPress={() => {
                  setWatchInfoTitle(apiRecommendation?.title ?? '');
                  setWatchInfoOrigin('recommendation');
                  setScreen('watchInfo');
                }}
              />

          </TVFocusGuideView>

          <View style={styles.footer}>

            <Text style={styles.footerText}>

              WATCHWISE • ONE SMART CHOICE

            </Text>

          </View>

        </ScrollView>

      </View>

    );

  }

  if (screen === 'groupResult') {

    return (

      <View style={styles.screen}>

        <ScrollView

          style={styles.scroll}

          contentContainerStyle={styles.recommendationContent}

          showsVerticalScrollIndicator={false}>

          <Header status="GROUP MATCH FOUND" />

          <View style={styles.groupResultTop}>

            <Text style={styles.groupEyebrow}>

              WATCHWISE GROUP BLEND

            </Text>

            <Text style={styles.groupResultTitle}>

              ONE CHOICE.

            </Text>

            <Text style={styles.groupResultTitle}>

              EVERYONE WINS.

            </Text>

            <Text style={styles.groupResultSubtitle}>

              We found the strongest overlap between everyone's preferences.

            </Text>

          </View>
          
    

          <View style={styles.groupResultLayout}>

            <View style={styles.groupMoviePanel}>

              <Text style={styles.groupPickLabel}>

                GROUP PICK

              </Text>

              <Text style={styles.groupMovieTitle}>

               {groupApiTitle ?? groupRecommendation.title}

              </Text>

              <Text style={styles.groupMovieDescription}>

                {groupRecommendation.description}

              </Text>

              <View style={styles.tagRow}>

                {groupRecommendation.tags.map(tag => (

                  <View key={tag} style={styles.tag}>

                    <Text style={styles.tagText}>{tag}</Text>

                  </View>

                ))}

              </View>

            </View>

            <View style={styles.groupScorePanel}>

              <Text style={styles.groupScoreLabel}>

                GROUP MATCH

              </Text>

              <View style={styles.groupScoreCircle}>

                <Text style={styles.groupScore}>

                  {groupRecommendation.match}

                </Text>

                <Text style={styles.matchLabel}>

                  MATCH

                </Text>

              </View>

            </View>

          </View>

          <View style={styles.peopleSummary}>

            <Text style={styles.peopleSummaryTitle}>

              EVERYONE'S CHOICE

            </Text>

            <View style={styles.peopleRow}>

              {groupRecommendation.preferences.map((preference, index) => (

                <View key={`person-${index + 1}`} style={styles.scoreCard}>

                  <Text style={styles.personName}>

                    PERSON {index + 1} · {preference.toUpperCase()}

                  </Text>

                  <Text style={styles.individualScore}>

                    {groupRecommendation.individualScores[index]}%

                  </Text>

                  <View style={styles.scoreTrack}>

                    <View

                      style={[

                        styles.scoreFill,

                        {width: `${groupRecommendation.individualScores[index]}%`},

                      ]}

                    />

                  </View>

                  <Text style={styles.scoreCaption}>

                    ESTIMATED MATCH

                  </Text>

                </View>

              ))}

            </View>

          </View>

          <TVFocusGuideView style={styles.recommendationButtons}>

            <ActionButton

              title="CHANGE GROUP"

              onPress={backToGroup}

            />

          <ActionButton
              title="WATCH NOW"
              primary={true}
              onPress={() => {
                setWatchInfoTitle(groupApiTitle ?? groupRecommendation.title);
                setWatchInfoOrigin('groupResult');
                setScreen('watchInfo');
              }}
           />

          </TVFocusGuideView>

          <View style={styles.footer}>

            <Text style={styles.footerText}>

              WATCHWISE • EVERYONE GETS A SAY

            </Text>

          </View>

        </ScrollView>

      </View>

    );

  }

  if (screen === 'watchInfo') {
  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.watchInfoContent}
        showsVerticalScrollIndicator={false}>

        <Header status="MOVIE SELECTED" />

        <View style={styles.watchInfoCard}>
          <Text style={styles.watchInfoEyebrow}>
            YOUR WATCHWISE PICK
          </Text>

          <Text style={styles.watchInfoEmoji}>🍿</Text>

          <Text style={styles.watchInfoHeadline}>
            YOUR MOVIE NIGHT
          </Text>

          <Text style={styles.watchInfoTitle}>
            {watchInfoTitle}
          </Text>

          <Text style={styles.watchInfoDescription}>
            Your next movie night starts here.
            Find this title on a supported streaming
            service and enjoy the show!
          </Text>

          <View style={styles.watchInfoNotice}>
            <Text style={styles.watchInfoNoticeText}>
              PLAYBACK IS AVAILABLE THROUGH
              {'\n'}SUPPORTED STREAMING SERVICES
            </Text>
          </View>

          <TVFocusGuideView style={styles.watchInfoButtons}>
            <ActionButton
              title="BACK TO RECOMMENDATION"
              primary={true}
              onPress={() => setScreen(watchInfoOrigin)}
            />
          </TVFocusGuideView>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            WATCHWISE • ONE SMART CHOICE
          </Text>
        </View>

      </ScrollView>
    </View>
  );
}

  if (screen === 'group') {

    const currentVibe =

      groupStep === 1

        ? personOneVibe

        : groupStep === 2

          ? personTwoVibe

          : personThreeVibe;

    const setCurrentVibe = (value: string) => {

      if (groupStep === 1) {

        setPersonOneVibe(value);

      } else if (groupStep === 2) {

        setPersonTwoVibe(value);

      } else {

        setPersonThreeVibe(value);

      }

    };

    const personName =

      groupStep === 1

        ? 'PERSON 1'

        : groupStep === 2

          ? 'PERSON 2'

          : 'PERSON 3';

    return (

      <View style={styles.screen}>

        <ScrollView

          style={styles.scroll}

          contentContainerStyle={styles.groupContent}

          showsVerticalScrollIndicator={false}>

          <Header status={`PERSON ${groupStep} OF 3`} />

          <View style={styles.groupHero}>

            <Text style={styles.groupEyebrow}>

              

            </Text>

            <Text style={styles.groupTitle}>

              YOUR TURN TO CHOOSE

            </Text>

            <Text style={styles.groupSubtitle}>

              YOUR CREW. YOUR VIBES. YOUR MOVIE.

            </Text>

          </View>

          <View style={styles.progressRow}>

            <View

              style={[

                styles.progressStep,

                groupStep >= 1 && styles.progressStepActive,

              ]}>

              <Text style={styles.progressNumber}>1</Text>

            </View>

            <View

              style={[

                styles.progressLine,

                groupStep >= 2 && styles.progressLineActive,

              ]}

            />

            <View

              style={[

                styles.progressStep,

                groupStep >= 2 && styles.progressStepActive,

              ]}>

              <Text style={styles.progressNumber}>2</Text>

            </View>

            <View

              style={[

                styles.progressLine,

                groupStep >= 3 && styles.progressLineActive,

              ]}

            />

            <View

              style={[

                styles.progressStep,

                groupStep >= 3 && styles.progressStepActive,

              ]}>

              <Text style={styles.progressNumber}>3</Text>

            </View>

          </View>

          <Text style={styles.chooseLabel}>

            CHOOSE YOUR VIBE

          </Text>

          <TVFocusGuideView style={styles.groupVibeRow}>

            {vibes.map((option, index) => (

              <GroupVibeCard

                key={option.id}

                vibe={option}

                selected={currentVibe === option.id}

                onPress={() => setCurrentVibe(option.id)}

                preferred={index === 0}

              />

            ))}

          </TVFocusGuideView>

          <View style={styles.groupChoicePreview}>

            <Text style={styles.previewLabel}>

              CURRENT CHOICE

            </Text>

            <Text style={styles.previewValue}>

              {currentVibe.toUpperCase()}

            </Text>

          </View>

          <TVFocusGuideView style={styles.recommendationButtons}>

            <ActionButton

              title={groupStep === 3 ? 'BLEND CHOICES' : 'NEXT PERSON'}

              primary={true}

              onPress={nextGroupPerson}

            />

          </TVFocusGuideView>

          <View style={styles.footer}>

            <Text style={styles.footerText}>

           

            </Text>

          </View>

        </ScrollView>

      </View>

    );

  }

  return (

    <View style={styles.screen}>

      <ScrollView

        style={styles.scroll}

        contentContainerStyle={styles.content}

        showsVerticalScrollIndicator={false}>

        <Header status="READY" />

        <View style={styles.hero}>

         <View style={styles.heroHeadline}>
  <Text style={styles.heroTitle}>LESS DEBATE</Text>

  <Text style={[styles.heroTitle, styles.heroTitleAccent]}>
    MORE MOVIE NIGHTS 🍿
  </Text>
</View>

          <Text style={styles.heroSubtitle}>

            Everyone's Taste One Perfect Match.

          </Text>

          <Text style={styles.heroSupporting}>

            Pick your vibe. 

          </Text>

        </View>

        <View style={styles.section}>

          <View style={styles.sectionHeader}>

            <Text style={styles.number}>01</Text>

            <Text style={styles.sectionTitle}>

              WHO IS WATCHING?

            </Text>

          </View>

          <TVFocusGuideView style={styles.cardsRow}>

            {viewers.map((option, index) => (

              <OptionCard

                key={option.id}

                option={option}

                selected={viewer === option.id}

                onPress={() => setViewer(option.id)}

                preferred={index === 1}

              />

            ))}

          </TVFocusGuideView>

        </View>

        <View style={styles.section}>

          <View style={styles.sectionHeader}>

            <Text style={styles.number}>02</Text>

            <Text style={styles.sectionTitle}>

              WHAT'S THE VIBE?

            </Text>

          </View>

          <TVFocusGuideView style={styles.cardsRow}>

            {vibes.map(option => (

              <OptionCard

                key={option.id}

                option={option}

                selected={vibe === option.id}

                onPress={() => setVibe(option.id)}

              />

            ))}

          </TVFocusGuideView>

        </View>

        <View style={styles.section}>

          <View style={styles.sectionHeader}>

            <Text style={styles.number}>03</Text>

            <Text style={styles.sectionTitle}>

              HOW MUCH TIME?

            </Text>

          </View>

          <TVFocusGuideView style={styles.cardsRow}>

            {times.map(option => (

              <OptionCard

                key={option.id}

                option={option}

                selected={time === option.id}

                onPress={() => setTime(option.id)}

              />

            ))}

          </TVFocusGuideView>

        </View>

        <TVFocusGuideView style={styles.buttonsRow}>

          <ActionButton

            title="GROUP BLEND"

            onPress={startGroupBlend}

          />

          <ActionButton

            title="FIND MY WATCH"

            primary={true}

            onPress={findMyWatch}

          />

        </TVFocusGuideView>

      {apiLoading && (

        <Text style={styles.apiFeedback}>

          CONNECTING TO WATCHWISE...

        </Text>

      )}

      {!!apiError && (

        <Text style={styles.apiError}>

          {apiError}

        </Text>

      )}

        <View style={styles.footer}>

          <Text style={styles.footerText}>

           

          </Text>

        </View>

      </ScrollView>

    </View>

  );

};

const Header = ({status}: {status: string}) => {

  return (

    <View style={styles.header}>

      <View>

        <Text style={styles.logo}>WATCHWISE</Text>

        <Text style={styles.logoAccent}>AI</Text>

      </View>

      <View style={styles.status}>

        <View style={styles.statusDot} />

        <Text style={styles.statusText}>

          {status}

        </Text>

      </View>

    </View>

  );

};

const PersonPreference = ({

  name,

  vibe,

}: {

  name: string;

  vibe: string;

}) => {

  return (

    <View style={styles.personCard}>

      <Text style={styles.personName}>{name}</Text>

      <Text style={styles.personVibe}>

        {vibe === 'funny' ? '😂 FUNNY' : vibe === 'action' ? '⚡ ACTION' : '🌿 RELAX'}

      </Text>

    </View>

  );

};

const styles = StyleSheet.create({

  screen: {

    flex: 1,

    backgroundColor: '#080B14',

  },

  scroll: {

    flex: 1,

  },

  content: {

    width: '100%',

    maxWidth: 1600,

    alignSelf: 'center',

    paddingHorizontal: 48,

    paddingTop: 42,

    paddingBottom: 50,

  },

  groupContent: {

    width: '100%',

    maxWidth: 1600,

    alignSelf: 'center',

    paddingHorizontal: 48,

    paddingTop: 42,

    paddingBottom: 50,

  },

  recommendationContent: {

    width: '100%',

    maxWidth: 1600,

    alignSelf: 'center',

    paddingHorizontal: 48,

    paddingTop: 42,

    paddingBottom: 50,

  },

  header: {

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    marginBottom: 25,

  },

  logo: {

    color: '#FFFFFF',

    fontSize: 30,

    fontWeight: '900',

    letterSpacing: 4,

  },

  logoAccent: {

    color: '#7180FF',

    fontSize: 13,

    fontWeight: '900',

    letterSpacing: 5,

    marginTop: 2,

  },

  status: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: '#111827',

    paddingHorizontal: 18,

    paddingVertical: 10,

    borderRadius: 20,

  },

  statusDot: {

    width: 8,

    height: 8,

    borderRadius: 4,

    backgroundColor: '#4FD18B',

    marginRight: 9,

  },

  statusText: {

    color: '#8993A8',

    fontSize: 11,

    fontWeight: '800',

    letterSpacing: 1.5,

  },

 hero: {
  marginBottom: 30,
  width: '100%',
  alignItems: 'center',
},
heroHeadline: {
  width: '100%',
  alignItems: 'center',
  justifyContent: 'center',
},

  heroTitle: {
  color: '#FFFFFF',
  fontSize: 46,
  lineHeight: 50,
  fontWeight: '900',
  letterSpacing: 1,
  textAlign: 'center',
  alignSelf: 'center',
  width: '100%',
},
  heroTitleAccent: {
  color: '#F5C451',
},

  heroSubtitle: {

    color: '#8A94A9',

    fontSize: 17,

    lineHeight: 25,

    marginTop: 5,

  },
  heroSupporting: {
  color: '#AAB4C3',
  fontSize: 18,
  textAlign: 'center',
  marginTop: 12,
},

  section: {
  marginBottom: 23,
  width: '100%',
  alignItems: 'center',
},

  sectionHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  alignSelf: 'center',
  width: 944,
  marginBottom: 11,
},

  number: {

    color: '#7180FF',

    fontSize: 13,

    fontWeight: '900',

    letterSpacing: 1,

    marginRight: 12,

  },

  sectionTitle: {

    color: '#DCE1EE',

    fontSize: 15,

    fontWeight: '900',

    letterSpacing: 1.7,

  },

  cardsRow: {
  flexDirection: 'row',
  width: '100%',
  justifyContent: 'center',
  alignItems: 'stretch',
  gap: 16,
},

  optionCard: {
  width: 300,
  height: 116,
  backgroundColor: '#111625',
  borderRadius: 18,
  borderWidth: 2,
  borderColor: '#20283A',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 0,
},

  optionCardSelected: {

    backgroundColor: '#151D3D',

    borderColor: '#6575F5',

  },

  optionCardFocused: {

    borderColor: '#FFFFFF',

    transform: [{scale: 1.05}],

  },

 iconCircle: {
  width: 48,
  height: 48,
  borderRadius: 24,
  backgroundColor: '#1C2435',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 10,
},
  iconCircleSelected: {

    backgroundColor: '#2D3970',

  },

  iconText: {
  color: '#FFFFFF',
  fontSize: 26,
  fontWeight: '900',
  textAlign: 'center',
},

optionText: {
  color: '#B8C0D0',
  fontSize: 16,
  fontWeight: '900',
  letterSpacing: 1,
  textAlign: 'center',
},

  optionTextSelected: {

    color: '#FFFFFF',

  },

  selectedIndicator: {

    position: 'absolute',

    width: 7,

    height: 7,

    borderRadius: 4,

    backgroundColor: '#7C8CFF',

    right: 11,

    top: 10,

  },

  buttonsRow: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  width: '100%',
  marginTop: 12,
  marginBottom: 25,
  gap: 16,
},

  actionButton: {

    height: 64,

    minWidth: 235,

    paddingHorizontal: 28,

    backgroundColor: '#111625',

    borderRadius: 13,

    borderWidth: 2,

    borderColor: '#252D40',

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: 18,

  },

  primaryActionButton: {

    minWidth: 330,

    backgroundColor: '#5969E8',

    borderColor: '#7180FF',

  },

  actionButtonFocused: {

    borderColor: '#FFFFFF',

    transform: [{scale: 1.05}],

  },

actionButtonText: {
  color: '#FFFFFF',
  fontSize: 18,
  fontWeight: '900',
  letterSpacing: 1,
  textAlign: 'center',
},

  footer: {

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

  },

  footerText: {

    color: '#555F73',

    fontSize: 10,

    fontWeight: '800',

    letterSpacing: 1.1,

  },
recommendationTitle: {
  color: '#FFFFFF',
  fontSize: 44,
  lineHeight: 52,
  fontWeight: '900',
  letterSpacing: 0.5,
  maxWidth: 900,
  flexShrink: 1,
},

recommendationLayout: {
  flexDirection: 'row',
  alignItems: 'center',
  width: '100%',
  minHeight: 280,
  marginTop: 12,
  marginBottom: 28,
  gap: 16,
},

 moviePanel: {
  flex: 1,
  paddingLeft: 20,
  paddingRight: 8,
  justifyContent: 'center',
  minWidth: 0,
},
  recommendationEyebrow: {

    color: '#7180FF',

    fontSize: 13,

    fontWeight: '900',

    letterSpacing: 2,

    marginBottom: 13,

  },



  recommendationDescription: {

    color: '#9BA5B8',

    fontSize: 18,

    lineHeight: 27,

    maxWidth: 720,

    marginTop: 15,

  },

  tagRow: {

    flexDirection: 'row',

    marginTop: 19,

  },

  tag: {

    backgroundColor: '#111625',

    borderWidth: 1,

    borderColor: '#2A344B',

    borderRadius: 20,

    paddingHorizontal: 18,

    paddingVertical: 9,

    marginRight: 9,

  },

  tagText: {

    color: '#B9C2D5',

    fontSize: 11,

    fontWeight: '900',

    letterSpacing: 1,

  },

  matchPanel: {
  width: 260,
  minHeight: 260,
  backgroundColor: '#0F1422',
  borderWidth: 2,
  borderColor: '#20283A',
  borderRadius: 22,
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: 20,
},

  matchSmallTitle: {

    color: '#6575F5',

    fontSize: 11,

    fontWeight: '900',

    letterSpacing: 1.7,

    marginBottom: 10,

  },

 matchCircle: {
  width: 155,
  height: 155,
  borderRadius: 78,
  backgroundColor: '#151D3D',
  borderWidth: 4,
  borderColor: '#6575F5',
  alignItems: 'center',
  justifyContent: 'center',
},
matchNumber: {
  color: '#FFFFFF',
  fontSize: 48,
  fontWeight: '900',
  textAlign: 'center',
},

  matchLabel: {

    color: '#8A94A9',

    fontSize: 10,

    fontWeight: '900',

    letterSpacing: 1.5,

    marginTop: 2,

  },

  matchCaption: {

    color: '#566176',

    fontSize: 9,

    fontWeight: '900',

    letterSpacing: 2,

    marginTop: 10,

  },

reasonBox: {
  backgroundColor: '#0F1422',
  borderWidth: 2,
  borderColor: '#20283A',
  borderRadius: 20,
  padding: 28,
  marginBottom: 28,
  width: '100%',
},
 
  reasonHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 14,
},

  reasonDot: {

    width: 8,

    height: 8,

    borderRadius: 4,

    backgroundColor: '#6575F5',

    marginRight: 10,

  },

reasonTitle: {
  color: '#FFFFFF',
  fontSize: 24,
  fontWeight: '900',
  letterSpacing: 1.5,
},
reasonText: {
  color: '#B8C0D0',
  fontSize: 22,
  lineHeight: 32,
  fontWeight: '500',
},

  reasonGrid: {

    flexDirection: 'row',

  },

  reasonItem: {

    flex: 1,

    borderTopWidth: 1,

    borderTopColor: '#1D2535',

    paddingTop: 10,

    marginRight: 20,

  },

  reasonLabel: {

    color: '#6575F5',

    fontSize: 17,

    fontWeight: '900',

    letterSpacing: 1.2,

    marginBottom: 5,

  },

  reasonValue: {

    color: '#FFFFFF',

    fontSize: 21,

    fontWeight: '900',

    letterSpacing: 1,

  },

 recommendationButtons: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 20,
  width: '100%',
  marginTop: 8,
  marginBottom: 28,
},
  groupHero: {

    marginTop: 10,

    marginBottom: 25,

  },

  groupEyebrow: {
  color: '#7180FF',
  fontSize: 16,
  fontWeight: '900',
  letterSpacing: 2,
  marginBottom: 14,
},

  groupTitle: {

    color: '#FFFFFF',

    fontSize: 36,

    lineHeight: 42,

    fontWeight: '900',

    letterSpacing: 1,
    textAlign: 'center',
    alignSelf: 'center',
    width: '100%',

  },

 groupSubtitle: {
  color: '#8A94A9',
  fontSize: 17,
  marginTop: 10,
  textAlign: 'center',
  alignSelf: 'center',
  width: '100%',
},

  progressRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: 35,

  },

  progressStep: {

    width: 38,

    height: 38,

    borderRadius: 19,

    backgroundColor: '#111625',

    borderWidth: 2,

    borderColor: '#252D40',

    alignItems: 'center',

    justifyContent: 'center',

  },

  progressStepActive: {

    backgroundColor: '#5969E8',

    borderColor: '#7180FF',

  },

  progressNumber: {

    color: '#FFFFFF',

    fontSize: 13,

    fontWeight: '900',

  },

  progressLine: {

    width: 130,

    height: 2,

    backgroundColor: '#252D40',

  },

  progressLineActive: {

    backgroundColor: '#6575F5',

  },

  chooseLabel: {

    color: '#DCE1EE',

    fontSize: 15,

    fontWeight: '900',

    letterSpacing: 1.7,

    textAlign: 'center',

    marginBottom: 18,

  },

  groupVibeRow: {

    flexDirection: 'row',

    justifyContent: 'center',

  },

  groupVibeCard: {

    width: 250,

    height: 120,

    backgroundColor: '#111625',

    borderWidth: 2,

    borderColor: '#20283A',

    borderRadius: 16,

    alignItems: 'center',

    justifyContent: 'center',

    marginHorizontal: 9,

  },

groupVibeCardSelected: {
  backgroundColor: '#1A2348',
  borderColor: '#7886FF',
  borderWidth: 3,
},

  groupVibeCardFocused: {
  borderColor: '#FFFFFF',
  transform: [{scale: 1.05}],
},

 groupVibeIcon: {
  color: '#FFFFFF',
  fontSize: 30,
  fontWeight: '900',
  marginBottom: 12,
  textAlign: 'center',
},
  groupVibeText: {
  color: '#B8C0D0',
  fontSize: 18,
  fontWeight: '900',
  letterSpacing: 1.5,
  textAlign: 'center',
},

groupVibeTextSelected: {
  color: '#FFFFFF',
},

  groupChoicePreview: {
  alignSelf: 'center',
  minWidth: 220,
  backgroundColor: '#111A32',
  borderWidth: 2,
  borderColor: '#6575F5',
  borderRadius: 16,
  paddingHorizontal: 44,
  paddingVertical: 19,
  marginTop: 25,
  marginBottom: 25,
  alignItems: 'center',
},

  previewLabel: {
  color: '#8996FF',
  fontSize: 12,
  fontWeight: '900',
  letterSpacing: 1.8,
  marginBottom: 8,
  textAlign: 'center',
},

  previewValue: {
  color: '#FFFFFF',
  fontSize: 19,
  fontWeight: '900',
  letterSpacing: 1.8,
  textAlign: 'center',
},

  groupResultTop: {

    marginTop: 10,

    marginBottom: 20,

  },

 groupResultTitle: {
  color: '#FFFFFF',
  fontSize: 43,
  lineHeight: 48,
  fontWeight: '900',
  letterSpacing: 1,
  textAlign: 'center',
  alignSelf: 'center',
},

  groupResultSubtitle: {

    color: '#8A94A9',

    fontSize: 17,

    marginTop: 10,

  },

  groupResultLayout: {

    flexDirection: 'row',

    minHeight: 225,

    marginBottom: 22,

  },

  groupMoviePanel: {

    flex: 1,

    backgroundColor: '#0F1422',

    borderWidth: 2,

    borderColor: '#20283A',

    borderRadius: 18,

    padding: 25,

    marginRight: 18,

    justifyContent: 'center',

  },

  groupPickLabel: {

    color: '#6575F5',

    fontSize: 11,

    fontWeight: '900',

    letterSpacing: 1.7,

    marginBottom: 10,

  },

  groupMovieTitle: {

    color: '#FFFFFF',

    fontSize: 34,

    lineHeight: 40,

    fontWeight: '900',

    letterSpacing: 1,

  },

  groupMovieDescription: {

    color: '#9BA5B8',

    fontSize: 16,

    lineHeight: 24,

    marginTop: 10,

    maxWidth: 700,

  },

  groupScorePanel: {

    width: 300,

    backgroundColor: '#111625',

    borderWidth: 2,

    borderColor: '#20283A',

    borderRadius: 18,

    alignItems: 'center',

    justifyContent: 'center',

  },

  groupScoreLabel: {

    color: '#6575F5',

    fontSize: 11,

    fontWeight: '900',

    letterSpacing: 1.7,

    marginBottom: 10,

  },

  groupScoreCircle: {

    width: 145,

    height: 145,

    borderRadius: 73,

    backgroundColor: '#151D3D',

    borderWidth: 4,

    borderColor: '#6575F5',

    alignItems: 'center',

    justifyContent: 'center',

  },

  groupScore: {

    color: '#FFFFFF',

    fontSize: 35,

    fontWeight: '900',

  },

  peopleSummary: {

    backgroundColor: '#0F1422',

    borderWidth: 2,

    borderColor: '#20283A',

    borderRadius: 16,

    padding: 20,

    marginBottom: 23,

  },

  peopleSummaryTitle: {

    color: '#FFFFFF',

    fontSize: 13,

    fontWeight: '900',

    letterSpacing: 1.5,

    marginBottom: 14,

  },

  peopleRow: {

    flexDirection: 'row',

  },

  personCard: {

    flex: 1,

    backgroundColor: '#111625',

    borderWidth: 1,

    borderColor: '#252D40',

    borderRadius: 12,

    padding: 14,

    marginRight: 12,

  },

  personName: {

    color: '#6575F5',

    fontSize: 10,

    fontWeight: '900',

    letterSpacing: 1.2,

    marginBottom: 7,

  },

  personVibe: {

    color: '#FFFFFF',

    fontSize: 14,

    fontWeight: '900',

    letterSpacing: 1.2,

  },

  scoreCard: {

    flex: 1,

    minWidth: 0,

    backgroundColor: '#111625',

    borderWidth: 1,

    borderColor: '#252D40',

    borderRadius: 12,

    padding: 12,

    marginRight: 8,

  },

  individualScore: {

    color: '#FFFFFF',

    fontSize: 25,

    fontWeight: '900',

    marginTop: 5,

    marginBottom: 9,

  },

  scoreTrack: {

    height: 8,

    backgroundColor: '#252D40',

    borderRadius: 4,

    overflow: 'hidden',

  },

  scoreFill: {

    height: 8,

    backgroundColor: '#6575F5',

    borderRadius: 4,

  },

  scoreCaption: {

    color: '#9BA5B8',

    fontSize: 9,

    fontWeight: '800',

    letterSpacing: 0.8,

    marginTop: 7,

  },

  apiFeedback: {

    color: '#9BA5B8',

    fontSize: 13,

    fontWeight: '800',

    letterSpacing: 1,

    marginBottom: 12,

  },

  apiError: {

    color: '#FF8A8A',

    fontSize: 13,

    maxWidth: 850,

    marginBottom: 12,

  },
  watchInfoContent: {
  width: '100%',
  maxWidth: 1600,
  alignSelf: 'center',
  paddingHorizontal: 48,
  paddingVertical: 24,
  flexGrow: 1,
  justifyContent: 'center',
},

watchInfoCard: {
  width: '100%',
  maxWidth: 1000,
  alignSelf: 'center',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#0F1422',
  borderWidth: 2,
  borderColor: '#28345A',
  borderRadius: 24,
  paddingHorizontal: 48,
  paddingVertical: 34,
  marginTop: 24,
  marginBottom: 28,
},

watchInfoEyebrow: {
  color: '#8996FF',
  fontSize: 15,
  fontWeight: '900',
  letterSpacing: 2.5,
  textAlign: 'center',
  marginBottom: 16,
},

watchInfoEmoji: {
  fontSize: 54,
  marginBottom: 12,
  textAlign: 'center',
},

watchInfoHeadline: {
  color: '#F5C451',
  fontSize: 28,
  lineHeight: 36,
  fontWeight: '900',
  letterSpacing: 2,
  textAlign: 'center',
  marginBottom: 18,
},

watchInfoTitle: {
  color: '#FFFFFF',
  fontSize: 38,
  lineHeight: 46,
  fontWeight: '900',
  textAlign: 'center',
  maxWidth: 850,
  marginBottom: 18,
},

watchInfoDescription: {
  color: '#B8C0D0',
  fontSize: 20,
  lineHeight: 30,
  textAlign: 'center',
  maxWidth: 750,
  marginBottom: 22,
},

watchInfoNotice: {
  backgroundColor: '#151D3D',
  borderWidth: 1,
  borderColor: '#6575F5',
  borderRadius: 12,
  paddingHorizontal: 24,
  paddingVertical: 14,
  marginBottom: 26,
},

watchInfoNoticeText: {
  color: '#C5CCFF',
  fontSize: 12,
  fontWeight: '900',
  letterSpacing: 1.2,
  textAlign: 'center',
},

watchInfoButtons: {
  width: '100%',
  alignItems: 'center',
  justifyContent: 'center',
},

});
