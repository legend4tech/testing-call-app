import Typography from '@/components/formatting/Typography'
import { Colors } from '@/constants/Colors'
import React from 'react'
import { TouchableOpacity, View } from 'react-native'
import AppButton from '../buttons/AppButton'
import { BottomSheetModal } from '../ui/CustomBottomSheet'

interface QuestionaireSheetProps{
    visible: boolean;
    onClose: () => void
    onRightBtnClick?: () => void
    title?: string;
    rightText?:string;
    variant?: any;
    data?: any;
    snapPoints?: string[]
    selectedAnswers: { [key: string]: string };
    setSelectedAnswers: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
}

const QuestionaireSheet:React.FC<QuestionaireSheetProps> = ({visible, selectedAnswers, setSelectedAnswers, onClose, snapPoints=["60%"], title, rightText, variant, data = [], onRightBtnClick}) => {
    const handleSelect = (questionId: string, option: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  // Check if all questions are answered
  const allQuestionsAnswered = data.length > 0 && data.every((question: any) => selectedAnswers[question.id]);
  const isDisabled = !allQuestionsAnswered;

  return ( 
    <BottomSheetModal footer={<View className='h-[76px] flex-row mt-10 justify-between pb-5 items-center px-3'> 
            <AppButton disabled={isDisabled} isLoading={false} variant={variant} title={rightText ?? ""} style={{ width: '100%'}} height={56} handlePress={onRightBtnClick}/> 
         </View>} visible={visible} onClose={onClose} backdropOpacity={0.5} snapPoints={snapPoints}>
        <Typography size={20} weight="700" style={{ color: Colors.white.dark, fontFamily:'Nunito', marginBottom: 24 }}> {title} </Typography>

        {data?.map((question: any) => (
            <View key={question.id} className='mt-5'>
                <Typography size={16} weight='600' color={Colors.white.light}>{question.label}</Typography>

               <View className="flex-row items-center mt-2 flex-wrap">
                    {question.options.map((option: string, index: number) => {
                    const isSelected = selectedAnswers[question.id] === option;

                    return (
                        <TouchableOpacity key={index} className="mr-4 mb-2 flex-row items-center" onPress={() => handleSelect(question.id, option)} >
                            <View className={`h-6 w-6 rounded-full border mr-2 items-center justify-center ${isSelected ? 'border-[#0B5297]' : 'border-[#6A6A6A]'}`} >
                                {isSelected && <View className="h-4 w-4 rounded-full bg-[#0B5297]" />}
                            </View>
                            <Typography size={14} weight='400' color={Colors.white.dark}>{option}</Typography>
                        </TouchableOpacity>
                        );
                    })}
                </View>
            </View>
        ))}

        {/* Error message - show when not all questions are answered */}
        {!allQuestionsAnswered && data.length > 0 && (
            <Typography size={14} weight="400" color="#FF0000" style={{ marginTop: 16 }}>
                Please select an option to continue
            </Typography>
        )}
        
    </BottomSheetModal>
  )
}

export default QuestionaireSheet