import React, {useState} from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const BUTTONS = [
  ['C', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '⌫', '='],
];

function App(): React.JSX.Element {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForSecond, setWaitingForSecond] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const handleNumber = (num: string) => {
    if (showResult) {
      setDisplay(num);
      setExpression('');
      setShowResult(false);
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecond(false);
      return;
    }
    if (waitingForSecond) {
      setDisplay(num);
      setWaitingForSecond(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const handleDecimal = () => {
    if (showResult) {
      setDisplay('0.');
      setExpression('');
      setShowResult(false);
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecond(false);
      return;
    }
    if (waitingForSecond) {
      setDisplay('0.');
      setWaitingForSecond(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleOperator = (op: string) => {
    if (showResult) {
      const current = parseFloat(display);
      setFirstOperand(current);
      setOperator(op);
      setWaitingForSecond(true);
      setShowResult(false);
      setExpression('');
      return;
    }
    const current = parseFloat(display);
    if (firstOperand !== null && !waitingForSecond) {
      const result = calculate(firstOperand, current, operator!);
      setDisplay(String(result));
      setFirstOperand(result);
    } else {
      setFirstOperand(current);
    }
    setOperator(op);
    setWaitingForSecond(true);
  };

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷': return b !== 0 ? a / b : 0;
      default: return b;
    }
  };

  const handleEqual = () => {
    if (firstOperand === null || operator === null) return;
    const current = parseFloat(display);
    const result = calculate(firstOperand, current, operator);
    setExpression(`${firstOperand} ${operator} ${current}`);
    setDisplay(String(result));
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecond(false);
    setShowResult(true);
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecond(false);
    setShowResult(false);
  };

  const handleToggleSign = () => {
    setDisplay(String(parseFloat(display) * -1));
  };

  const handlePercent = () => {
    setDisplay(String(parseFloat(display) / 100));
  };

  const handleBackspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const handlePress = (btn: string) => {
    if (btn >= '0' && btn <= '9') return handleNumber(btn);
    if (btn === '.') return handleDecimal();
    if (btn === 'C') return handleClear();
    if (btn === '±') return handleToggleSign();
    if (btn === '%') return handlePercent();
    if (btn === '⌫') return handleBackspace();
    if (btn === '=') return handleEqual();
    return handleOperator(btn);
  };

  const isOperator = (btn: string) => ['+', '−', '×', '÷'].includes(btn);
  const isTopRow = (btn: string) => ['C', '±', '%'].includes(btn);

  // Build the live expression string while typing
  const liveExpression =
    firstOperand !== null && operator !== null
      ? waitingForSecond
        ? `${firstOperand} ${operator}`
        : `${firstOperand} ${operator} ${display}`
      : display;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1c1c1e" />
      <View style={styles.displayContainer}>
        {showResult ? (
          <>
            <Text style={styles.expression} numberOfLines={1} adjustsFontSizeToFit>
              {expression}
            </Text>
            <Text
              style={styles.display}
              numberOfLines={1}
              adjustsFontSizeToFit
              accessibilityRole="text"
              accessibilityLabel={`Result: ${display}`}>
              {display}
            </Text>
          </>
        ) : (
          <Text
            style={styles.display}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityRole="text"
            accessibilityLabel={`Input: ${liveExpression}`}>
            {liveExpression}
          </Text>
        )}
      </View>
      <View style={styles.buttons}>
        {BUTTONS.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map(btn => (
              <TouchableOpacity
                key={btn}
                style={[
                  styles.button,
                  isOperator(btn) && styles.operatorButton,
                  isTopRow(btn) && styles.topButton,
                  btn === '=' && styles.equalButton,
                ]}
                onPress={() => handlePress(btn)}
                accessibilityRole="button"
                accessibilityLabel={btn}>
                <Text
                  style={[
                    styles.buttonText,
                    isTopRow(btn) && styles.topButtonText,
                  ]}>
                  {btn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1c1c1e',
  },
  displayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  expression: {
    color: '#888',
    fontSize: 24,
    fontWeight: '300',
    marginBottom: 4,
  },
  display: {
    color: '#fff',
    fontSize: 64,
    fontWeight: '300',
  },
  buttons: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  button: {
    flex: 1,
    aspectRatio: 1,
    marginHorizontal: 6,
    borderRadius: 40,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '500',
  },
  operatorButton: {
    backgroundColor: '#ff9f0a',
  },
  topButton: {
    backgroundColor: '#a5a5a5',
  },
  topButtonText: {
    color: '#1c1c1e',
  },
  equalButton: {
    backgroundColor: '#ff9f0a',
  },
});

export default App;
