import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Message = { role: 'user' | 'assistant'; content: string };
const STARTERS = ['Summarise a difficult paper', 'Compare two arguments'];

export default function ChatPage() {
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [notice, setNotice] = useState('');
  const send = () => {
    const content = draft.trim();
    if (!content) return;
    setMessages((current) => [...current, { role: 'user', content }]);
    setDraft('');
    setNotice(
      'Open this case file on the web to receive the connected research reply.'
    );
  };
  return (
    <SafeAreaView className="flex-1 bg-[#fbfaf7]" edges={['top']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="border-b border-black/10 px-5 py-4 flex-row items-center justify-between">
          <Text className="text-[#111] text-xl font-semibold">OmniAgent</Text>
          <Text className="text-[#6b6b6b] text-xs">3,000 turns</Text>
        </View>
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow justify-center px-5 py-8"
        >
          {messages.length === 0 ? (
            <View className="items-center">
              <View className="w-24 h-24 rounded-full border border-[#111] items-center justify-center mb-7 bg-[#f2efe8]">
                <Text className="text-[#111] text-3xl">OA</Text>
              </View>
              <Text className="uppercase tracking-widest text-[#6b6b6b] text-xs mb-3">
                A fresh case file
              </Text>
              <Text className="text-[#111] text-4xl text-center mb-4">
                What are we investigating?
              </Text>
              <Text className="text-[#4a4a4a] text-center leading-6 mb-7">
                Your first exchange starts a private research thread.
              </Text>
              {STARTERS.map((starter) => (
                <Pressable
                  key={starter}
                  onPress={() => setDraft(starter)}
                  className="border border-black/15 rounded-full px-4 py-3 mb-2"
                >
                  <Text className="text-[#111]">{starter}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            messages.map((message, index) => (
              <View
                key={`${message.role}-${index}`}
                className="self-end max-w-[88%] bg-[#111] rounded-2xl rounded-br-sm px-4 py-3 mb-3"
              >
                <Text className="text-[#fbfaf7]">{message.content}</Text>
              </View>
            ))
          )}
          {notice ? (
            <Text
              accessibilityLiveRegion="polite"
              className="text-[#a3445f] text-center mt-4"
            >
              {notice}
            </Text>
          ) : null}
        </ScrollView>
        <View className="px-4 pb-3">
          <View className="border border-black/15 bg-white rounded-2xl p-2 flex-row items-end">
            <TextInput
              multiline
              value={draft}
              onChangeText={setDraft}
              placeholder="Ask the question…"
              placeholderTextColor="#6b6b6b"
              className="flex-1 text-[#111] px-2 py-2 min-h-12"
            />
            <Pressable
              accessibilityLabel="Send message"
              onPress={send}
              className="w-11 h-11 rounded-full bg-[#111] items-center justify-center"
            >
              <Text className="text-white text-xl">↑</Text>
            </Pressable>
          </View>
          <Text className="text-[#6b6b6b] text-xs text-center mt-2">
            Voice and GPU features · Coming soon
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
