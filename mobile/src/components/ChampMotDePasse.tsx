import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';

type Props = Omit<TextInputProps, 'secureTextEntry'>;

export default function ChampMotDePasse({
                                            style,
                                            accessibilityLabel = 'Mot de passe',
                                            ...props
                                        }: Props) {
    const [visible, setVisible] = useState(false);

    return (
        <View style={styles.conteneur}>
            <TextInput
                {...props}
                accessibilityLabel={accessibilityLabel}
                style={[style, styles.saisie]}
                secureTextEntry={!visible}
            />

            <Pressable
                style={styles.oeil}
                onPress={() => setVisible((actuel) => !actuel)}
                accessibilityRole="button"
                accessibilityLabel={
                    visible
                        ? `Masquer : ${accessibilityLabel}`
                        : `Afficher : ${accessibilityLabel}`
                }
            >
                <Ionicons
                    name={visible ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#A1A1AA"
                />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    conteneur: {
        position: 'relative',
    },
    saisie: {
        paddingRight: 48,
    },
    oeil: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
});