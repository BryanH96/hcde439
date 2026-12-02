
const int potentiometerPin = A5;
const int buttonPin = 2;
const int ledPin = 9;
unsigned long lastSent = 0;

void setup() {
  Serial.begin(9600);
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, LOW);
}

void loop() {
  if (Serial.available() > 0) {
    char command = Serial.read();
    if (command == 'H') {
      digitalWrite(ledPin, HIGH);
    }
    if (command == 'L') {
      digitalWrite(ledPin, LOW);
    }
  }

  if (millis() - lastSent >= 30) {
    lastSent = millis();
    int potentiometerValue = analogRead(potentiometerPin);
    int pressed = (digitalRead(buttonPin) == LOW) ? 1 : 0;

    Serial.print(potentiometerValue);
    Serial.print(',');
    Serial.println(pressed);
  }
}
