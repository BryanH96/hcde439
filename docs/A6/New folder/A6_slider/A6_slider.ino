
// Set the SoftPot analog input pin.
const int potPin = A5;

// Set the button input pin.
const int buttonPin = 2;

// Set the passive buzzer output pin.
const int buzzerPin = 8;

// Set the LED output pin.
const int ledPin = 9;

void setup() {
  // Set the button as input with internal pull-up.
  pinMode(buttonPin, INPUT_PULLUP);

  // Set the buzzer pin as output.
  pinMode(buzzerPin, OUTPUT);

  // Set the LED pin as output.
  pinMode(ledPin, OUTPUT);

  // Keep the LED off initially.
  digitalWrite(ledPin, LOW);

  // Start serial communication for debugging.
  Serial.begin(9600);
}

void loop() {
  // Read the SoftPot analog value from 0 to 1023.
  int potValue = analogRead(potPin);

  // Convert the analog value to a frequency from 440 to 2000 Hz.
  int frequency = map(potValue, 0, 1023, 440, 1400);

  // Read the button state.
  int buttonState = digitalRead(buttonPin);

  // Check if the button is pressed.
  if (buttonState == LOW) {

    // Play the frequency selected by the SoftPot.
    tone(buzzerPin, frequency);

    // Turn on the LED while sound is playing.
    digitalWrite(ledPin, HIGH);

  } else {

    // Stop the sound when the button is released.
    noTone(buzzerPin);

    // Turn off the LED.
    digitalWrite(ledPin, LOW);
  }

  // Print the frequency for debugging.
  Serial.println(frequency);

  // Wait briefly before the next reading.
  delay(10);
}
