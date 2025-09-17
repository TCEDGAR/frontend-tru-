import { Component, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ChatService, ChatResponse } from '../services/chat.service';

interface Message {
  sender: string;
  text: string;
  timestamp: Date;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('chatBody') private chatBody!: ElementRef;
  @ViewChild('messageInput') private messageInput!: ElementRef;

  messages: Message[] = [];
  userInput: string = '';
  conversationId?: string;
  isOpen = false;
  isTyping = false;

  constructor(private chatService: ChatService) {}

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    
    // Focus on input when chat opens
    if (this.isOpen) {
      setTimeout(() => {
        if (this.messageInput) {
          this.messageInput.nativeElement.focus();
        }
      }, 100);
    }
  }

  sendMessage() {
    if (!this.userInput.trim() || this.isTyping) return;

    const userMessage = this.userInput.trim();
    
    // Add user message to chat
    this.messages.push({ 
      sender: 'You', 
      text: userMessage,
      timestamp: new Date()
    });

    // Clear input and show typing indicator
    this.userInput = '';
    this.isTyping = true;

    // Call backend service
    this.chatService.sendMessage({ 
      message: userMessage, 
      conversationId: this.conversationId 
    }).subscribe({
      next: (res: ChatResponse) => {
        this.conversationId = res.conversationId;
        
        // Simulate typing delay for better UX
        setTimeout(() => {
          this.messages.push({ 
            sender: 'Bot', 
            text: res.reply,
            timestamp: new Date()
          });
          this.isTyping = false;
        }, 1000);
      },
      error: (error) => {
        console.error('Chat service error:', error);
        
        setTimeout(() => {
          this.messages.push({ 
            sender: 'Bot', 
            text: '⚠️ Sorry, I\'m having trouble connecting right now. Please try again in a moment.',
            timestamp: new Date()
          });
          this.isTyping = false;
        }, 1000);
      }
    });
  }

  private scrollToBottom(): void {
    if (this.chatBody) {
      try {
        this.chatBody.nativeElement.scrollTop = this.chatBody.nativeElement.scrollHeight;
      } catch (err) {
        console.error('Error scrolling to bottom:', err);
      }
    }
  }

  trackByIndex(index: number, item: Message): number {
    return index;
  }

  // Method to clear chat history (optional feature)
  clearChat() {
    this.messages = [];
    this.conversationId = undefined;
  }

  // Method to get formatted timestamp (optional feature)
  getFormattedTime(timestamp: Date): string {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}