import { Colors } from '@/constants/Colors'
import React, { useState } from 'react'
import { Dimensions, Pressable, StyleSheet, TextInput, View } from 'react-native'
import Typography from '@/components/formatting/Typography'
import Divide from './icons/Divide'
import Erase from './icons/Erase'
import Percent from './icons/Percent'

const { width } = Dimensions.get('window');
const PARENT_PADDING = 32; // 16px * 2 sides (from parent container)
const CONTAINER_PADDING = 0; // No additional padding needed
const GAP = 21; // gap between buttons
const BUTTON_SIZE = (width - PARENT_PADDING - CONTAINER_PADDING - (GAP * 3)) / 4;

const CalculatorPage = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('0');
  const [result, setResult] = useState<string | null>(null);
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);

  // Remove commas and format characters to get raw number string
  const parseNumberString = (value: string): string => {
    return value.replace(/,/g, '');
  };

  // Format number with commas and proper decimal handling
  const formatNumber = (value: string | number): string => {
    // Convert to string and remove any existing commas
    let numStr = typeof value === 'number' ? value.toString() : parseNumberString(value);
    
    // Handle empty or invalid input
    if (!numStr || numStr === '' || numStr === '-') {
      return '0';
    }

    // Check if it's a decimal number (including cases like "1234." where decimal part is empty)
    const hasDecimal = numStr.includes('.');
    const parts = hasDecimal ? numStr.split('.') : [numStr, ''];
    let integerPart = parts[0];
    const decimalPart = parts[1];

    // Handle negative numbers
    const isNegative = integerPart.startsWith('-');
    const absIntegerPart = isNegative ? integerPart.slice(1) : integerPart;

    // If integer part is empty or just a dash, handle it
    if (absIntegerPart === '' || absIntegerPart === '0') {
      if (hasDecimal) {
        return (isNegative ? '-0.' : '0.') + decimalPart;
      }
      return '0';
    }

    // Format integer part with commas (only if it has digits)
    let formattedInteger = absIntegerPart;
    if (absIntegerPart && /^\d+$/.test(absIntegerPart)) {
      formattedInteger = absIntegerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    
    // Combine parts
    if (hasDecimal) {
      return (isNegative ? '-' : '') + formattedInteger + '.' + decimalPart;
    } else {
      return (isNegative ? '-' : '') + formattedInteger;
    }
  };

  const formatDisplay = (value: string): string => {
    const num = parseFloat(parseNumberString(value));
    if (isNaN(num)) return '0';
    
    // Handle very large or very small numbers
    if (Math.abs(num) > 999999999 || (Math.abs(num) < 0.0001 && num !== 0)) {
      return num.toExponential(5);
    }
    
    // Format with commas
    return formatNumber(value);
  };

  const calculate = (prev: number, current: number, op: string): number => {
    let result: number;
    switch (op) {
      case '+':
        result = prev + current;
        break;
      case '-':
        result = prev - current;
        break;
      case 'x':
        result = prev * current;
        break;
      case '/':
        if (current === 0) {
          return NaN; // Handle division by zero
        }
        result = prev / current;
        break;
      default:
        return current;
    }
    
    // Round to avoid floating point precision issues
    return Math.round(result * 100000000) / 100000000;
  };

  const handleEquals = () => {
    if (previousValue !== null && operation) {
      const currentValue = parseFloat(parseNumberString(display));
      const calculatedResult = calculate(previousValue, currentValue, operation);
      if (isNaN(calculatedResult)) {
        setDisplay('Error');
        setExpression('Error');
        setResult(null);
        setPreviousValue(null);
        setOperation(null);
        setWaitingForNewValue(true);
        return;
      }
      const formattedResult = formatDisplay(String(calculatedResult));
      setDisplay(formattedResult);
      setResult(`=${formattedResult}`);
      setPreviousValue(null);
      setOperation(null);
      setWaitingForNewValue(true);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('0');
    setResult(null);
    setPreviousValue(null);
    setOperation(null);
    setWaitingForNewValue(false);
  };

  const handleErase = () => {
    const rawDisplay = parseNumberString(display);
    if (rawDisplay.length > 1 && rawDisplay !== '0') {
      const newRawDisplay = rawDisplay.slice(0, -1);
      // If after erasing we're left with just a decimal point or empty, set to 0
      if (newRawDisplay === '' || newRawDisplay === '.' || newRawDisplay === '-') {
        setDisplay('0');
        setExpression('0');
        return;
      }
      const newDisplay = formatNumber(newRawDisplay);
      setDisplay(newDisplay);
      // Update expression
      const lastChar = expression[expression.length - 1];
      if (['+', '-', 'x', '/'].includes(lastChar)) {
        setExpression(expression.slice(0, -1));
        setOperation(null);
      } else if (expression.length > 1) {
        const lastOpIndex = Math.max(
          expression.lastIndexOf('+'),
          expression.lastIndexOf('-'),
          expression.lastIndexOf('x'),
          expression.lastIndexOf('/')
        );
        if (lastOpIndex > 0) {
          // Format the expression part after the operator
          const exprAfterOp = expression.substring(lastOpIndex + 1);
          const rawExprAfterOp = parseNumberString(exprAfterOp);
          const newRawExprAfterOp = rawExprAfterOp.slice(0, -1);
          if (newRawExprAfterOp === '' || newRawExprAfterOp === '.' || newRawExprAfterOp === '-') {
            setExpression(expression.substring(0, lastOpIndex + 1) + '0');
            setDisplay('0');
          } else {
            const formattedExprAfterOp = formatNumber(newRawExprAfterOp);
            setExpression(expression.substring(0, lastOpIndex + 1) + formattedExprAfterOp);
          }
        } else {
          setExpression(newDisplay);
        }
      } else {
        setExpression('0');
      }
    } else {
      setDisplay('0');
      setExpression('0');
    }
  };

  const handlePercent = () => {
    const value = parseFloat(parseNumberString(display)) / 100;
    const formattedValue = formatDisplay(String(value));
    setDisplay(formattedValue);
    // Update expression
    const lastOpIndex = Math.max(
      expression.lastIndexOf('+'),
      expression.lastIndexOf('-'),
      expression.lastIndexOf('x'),
      expression.lastIndexOf('/')
    );
    if (lastOpIndex > 0) {
      setExpression(expression.substring(0, lastOpIndex + 1) + formattedValue);
    } else {
      setExpression(formattedValue);
    }
  };

  const handleDecimal = () => {
    if (waitingForNewValue) {
      setDisplay('0.');
      setExpression('0.');
      setWaitingForNewValue(false);
    } else {
      const rawDisplay = parseNumberString(display);
      if (rawDisplay.indexOf('.') === -1) {
        const newRawDisplay = rawDisplay + '.';
        const newDisplay = formatNumber(newRawDisplay);
        setDisplay(newDisplay);
        // Update expression
        const lastOpIndex = Math.max(
          expression.lastIndexOf('+'),
          expression.lastIndexOf('-'),
          expression.lastIndexOf('x'),
          expression.lastIndexOf('/')
        );
        if (lastOpIndex > 0) {
          const exprBeforeOp = expression.substring(0, lastOpIndex + 1);
          setExpression(exprBeforeOp + newDisplay);
        } else {
          setExpression(newDisplay);
        }
      }
    }
  };

  const handleNumberPress = (num: string) => {
    if (waitingForNewValue) {
      const formattedNum = formatNumber(num);
      setDisplay(formattedNum);
      setExpression(formattedNum);
      setResult(null); // Clear result when starting new number
      setWaitingForNewValue(false);
    } else {
      const rawDisplay = parseNumberString(display);
      // Handle number input
      let newRawDisplay: string;
      
      if (rawDisplay === '0') {
        // If display is 0, replace with new number (unless it's 0 or 00)
        if (num === '0' || num === '00') {
          newRawDisplay = '0';
        } else {
          newRawDisplay = num;
        }
      } else if (num === '00') {
        // Append 00 to existing number
        newRawDisplay = rawDisplay + '00';
      } else {
        // Append single digit
        newRawDisplay = rawDisplay + num;
      }
      
      const newDisplay = formatNumber(newRawDisplay);
      setDisplay(newDisplay);
      
      // Update expression
      if (operation && expression.endsWith(operation)) {
        setExpression(expression + newDisplay);
      } else if (rawDisplay === '0' && num !== '0' && num !== '00') {
        setExpression(newDisplay);
      } else {
        // Replace the last number in expression with the new formatted number
        const lastOpIndex = Math.max(
          expression.lastIndexOf('+'),
          expression.lastIndexOf('-'),
          expression.lastIndexOf('x'),
          expression.lastIndexOf('/')
        );
        if (lastOpIndex > 0) {
          setExpression(expression.substring(0, lastOpIndex + 1) + newDisplay);
        } else {
          setExpression(newDisplay);
        }
      }
    }
  };

  const handleOperationPress = (op: string) => {
    const rawDisplay = parseNumberString(display);
    const currentValue = parseFloat(rawDisplay);
    
    if (isNaN(currentValue)) {
      return; // Don't proceed if current value is invalid
    }

    if (previousValue === null) {
      setPreviousValue(currentValue);
      // Update expression to show the operation
      const lastChar = expression[expression.length - 1];
      if (['+', '-', 'x', '/'].includes(lastChar)) {
        setExpression(expression.slice(0, -1) + op);
      } else {
        setExpression(display + op);
      }
      setResult(null); // Clear result when starting new operation
    } else if (operation) {
      const calculatedResult = calculate(previousValue, currentValue, operation);
      if (isNaN(calculatedResult)) {
        setDisplay('Error');
        setExpression('Error');
        setResult(null);
        setPreviousValue(null);
        setOperation(null);
        setWaitingForNewValue(true);
        return;
      }
      const formattedResult = formatDisplay(String(calculatedResult));
      setDisplay(formattedResult);
      setExpression(formattedResult + op);
      setResult(null); // Clear result when continuing operation
      setPreviousValue(calculatedResult);
    }

    setWaitingForNewValue(true);
    setOperation(op);
  };

  const handleButtonPress = (item: any) => {
    if (typeof item.icon === 'string') {
      const value = item.icon;
      
      if (value === 'c') {
        handleClear();
      } else if (value === '=') {
        handleEquals();
      } else if (value === '.') {
        handleDecimal();
      } else if (['+', '-', 'x', '/'].includes(value)) {
        handleOperationPress(value);
      } else if (value === '00') {
        handleNumberPress('00');
      } else if (!isNaN(Number(value))) {
        handleNumberPress(value);
      }
    } else if (item.icon === Erase) {
      handleErase();
    } else if (item.icon === Percent) {
      handlePercent();
    } else if (item.icon === Divide) {
      handleOperationPress('/');
    }
  };

  const symbolsAndLetters=[
    {icon:"c", type: 'clear'},
    {icon:Erase, type: 'erase'},
    {icon:Percent, type: 'percent'},
    {icon:Divide, type: 'divide'},
    {icon:"7", type: 'number'},
    {icon: "8", type: 'number'},
    {icon: "9", type: 'number'},
    {icon: "x", type: 'operation'},
    {icon: "4", type: 'number'},
    {icon: "5", type: 'number'},
    {icon: "6", type: 'number'},
    {icon: "-", type: 'operation'},
    {icon: "1", type: 'number'},
    {icon: "2", type: 'number'},
    {icon: "3", type: 'number'},
    {icon: "+", type: 'operation'},
    {icon: "00", type: 'number'},
    {icon: "0", type: 'number'},
    {icon: ".", type: 'decimal'},
    {icon: "=", type: 'equals'},
  ]

  const renderButton = (item: any, index: number) => {
    const isIcon = typeof item.icon !== 'string';
    const IconComponent = isIcon ? item.icon : null;
    const text = !isIcon ? item.icon : null;
    const isLastInRow = (index + 1) % 4 === 0;
    const isOperation = ['+', '-', 'x', '/', '='].includes(text || '');
    const isEquals = text === '=';

    return (
      <Pressable
        key={index}
        style={[
          styles.button, 
          { width: BUTTON_SIZE },
          isLastInRow && { marginRight: 0 },
          isEquals && styles.equalsButton,
        ]}
        onPress={() => handleButtonPress(item)}
      >
        {isIcon && IconComponent ? (
          <IconComponent />
        ) : (
          <Typography 
            size={32} 
            weight='500' 
            color={isOperation ? Colors.white.light : Colors.white.light}
          >
            {text}
          </Typography>
        )}
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, marginBottom: 24 }}>
      <View className='flex-1 h-[315px] bg-[#141414] rounded-[12px] p-4 mb-4' style={{ justifyContent: 'flex-end' }}>
        <TextInput 
          value={expression}
          editable={false}
          style={[styles.displayInput, { textAlign: 'right' }]}
          multiline
          textAlignVertical="bottom"
        />
        {result && (
          <TextInput 
            value={result}
            editable={false}
            style={[styles.displayInput, styles.resultText, { textAlign: 'right' }]}
            multiline
            textAlignVertical="bottom"
          />
        )}
      </View>
      <View style={styles.gridContainer}>
        {symbolsAndLetters.map((item, index) => renderButton(item, index))}
      </View>
    </View>
  )
}

export default CalculatorPage

const styles = StyleSheet.create({
  displayInput: {
    color: Colors.white.light,
    fontSize: 48,
    fontWeight: '600',
    fontFamily: 'System',
    textAlign: 'right',
  },
  resultText: {
    fontSize: 36,
    color: Colors.gray.medium,
    marginTop: 8,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  button: {
    backgroundColor: '#1F1F1F',
    borderRadius: 12,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 21,
    marginBottom: 21,
  },
  equalsButton: {
    backgroundColor: '#0B5297',
  },
})