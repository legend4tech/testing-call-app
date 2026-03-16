import AnimatedNavButton from '@/components/animate/AnimatedNavButton'
import RightBtn from '@/components/buttons/RightBtn'
import OnboardingOne from '@/components/ui/Screens/OnboardingOne'
import OnboardingThree from '@/components/ui/Screens/OnboardingThree'
import OnboardingTwo from '@/components/ui/Screens/OnboardingTwo'
import { useLocalSearchParams } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft
} from 'react-native-reanimated'

const Onboarding = () => {
  const [currentStep, setCurrentStep] = useState(0)
  const {comingFrom} = useLocalSearchParams<{comingFrom: string}>()

  useEffect(() => {
    if (comingFrom === 'lang') {
      setCurrentStep(2)
    }
  }, [comingFrom])

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <Animated.View 
            key="step0"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(300)}
            style={{ 
              flex: 1, 
              backgroundColor: '#000', 
              overflow: 'hidden'
            }}
          >
            <OnboardingOne />
          </Animated.View>
        )
      case 1:
        return (
          <Animated.View 
            key="step1"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(300)}
            style={{ 
              flex: 1, 
              backgroundColor: '#000', 
              overflow: 'hidden' 
            }}
          >
            <OnboardingTwo />
          </Animated.View>
        )
      case 2:
        return (
          <Animated.View 
            key="step2"
            entering={SlideInRight.duration(300)}
            exiting={SlideOutLeft.duration(300)}
            style={{ 
              flex: 1, 
              backgroundColor: '#000', 
              overflow: 'hidden' 
            }}
          >
            <OnboardingThree handlePress={prevStep}/>
          </Animated.View>
        )
      default:
        return (
          <Animated.View 
            key="step0"
            entering={FadeIn.duration(300)}
            style={{ 
              flex: 1, 
              backgroundColor: '#000', 
            }}
          >
            <OnboardingOne />
          </Animated.View>
        )
    }
  }

  const nextStep = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(0)
    }
  }

  return (
    <View style={{
      flex: 1, 
      backgroundColor: '#000', // Match your app's background
      overflow: 'hidden' // Prevent any content from showing outside bounds
    }}>
      {renderStep()}

      {currentStep < 2 && (
        <Animated.View
          key={`button-${currentStep}`}
          entering={FadeIn.delay(200)}
          exiting={FadeOut}
        >
          <AnimatedNavButton isActive={currentStep < 2}>
            <RightBtn handlePress={nextStep} />
          </AnimatedNavButton>
        </Animated.View>
      )}
    </View>
  )
}

export default Onboarding