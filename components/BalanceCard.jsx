import { View, Text } from "react-native";
import { styles } from "../assets/styles/home.styles";
import { COLORS } from "../constants/colors";

export const BalanceCard = ({ summary }) => {
  const balance = Number(summary?.balance) || 0;
  const income = Number(summary?.income) || 0;
  const expenses = Math.abs(Number(summary?.expenses) || 0);

  const formatExactDecimals = (value) => {
    const num = Number(value) || 0;
    
    let str = num.toFixed(10).replace(/(\.\d*?[1-9])0+$/, "$1").replace(/\.0+$/, "");

    const [intPart, decPart] = str.split(".");

    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    return decPart ? `${formattedInt}.${decPart}` : formattedInt;
  };

  return (
    <View style={styles.balanceCard}>
      <Text style={styles.balanceTitle}>Total Balance</Text>
      <Text
        style={styles.balanceAmount}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        ${formatExactDecimals(balance)}
      </Text>

      <View style={styles.balanceStats}>
        <View style={styles.balanceStatItem}>
          <Text style={styles.balanceStatLabel}>Income</Text>
          <Text
            style={[styles.balanceStatAmount, { color: COLORS.income }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            +${formatExactDecimals(income)}
          </Text>
        </View>

        <View style={[styles.balanceStatItem, styles.statDivider]} />

        <View style={styles.balanceStatItem}>
          <Text style={styles.balanceStatLabel}>Expenses</Text>
          <Text
            style={[styles.balanceStatAmount, { color: COLORS.expense }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            -${formatExactDecimals(expenses)}
          </Text>
        </View>
      </View>
    </View>
  );
};