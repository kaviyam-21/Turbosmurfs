import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CheckCircle, XCircle, Clock, FileText, Eye, Plus } from 'lucide-react';
import { facultyAPI, getAuthToken } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useDataStore } from '../hooks/useDataStore';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';

export function FacultyDashboard() {
  const { user } = useAuth();
  const { submissions, updateSubmissionStatus, events, addEvent } = useDataStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [welcome, setWelcome] = useState<string>('');

  // Event form
  const [eventForm, setEventForm] = useState({ title: '', description: '', date: '' });

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = getAuthToken();
      if (token === 'dummy') {
        setWelcome(`Welcome to faculty dashboard, ${(user?.full_name || user?.username) ?? 'Faculty'}!`);
        setLoading(false);
        return;
      }
      try {
        const data = await facultyAPI.getDashboard();
        setWelcome(data.message);
      } catch (err) {
        setError('Failed to load faculty dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user]);

  const verificationStats = {
    pending: submissions.filter(s => s.status === 'Pending').length,
    approved: submissions.filter(s => s.status === 'Approved').length,
    rejected: submissions.filter(s => s.status === 'Rejected').length,
    totalThisMonth: submissions.length
  };

  const handleApprove = (submissionId: number) => {
    updateSubmissionStatus(submissionId, 'Approved');
  };

  const handleReject = (submissionId: number) => {
    updateSubmissionStatus(submissionId, 'Rejected');
  };

  const handleViewDocument = (document: string) => {
    console.log(`Viewing document: ${document}`);
  };

  const handleCreateEvent = () => {
    if (!eventForm.title || !eventForm.date) return;
    addEvent({ title: eventForm.title, description: eventForm.description, date: eventForm.date, createdBy: user?.full_name || user?.username || 'Faculty' });
    setEventForm({ title: '', description: '', date: '' });
  };

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="min-h-[60vh] flex items-center justify-center text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
          <p className="text-gray-600">{welcome || 'Verification overview'}</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-900">{verificationStats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Approved</p>
                <p className="text-2xl font-bold text-green-900">{verificationStats.approved}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">Rejected</p>
                <p className="text-2xl font-bold text-red-900">{verificationStats.rejected}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total</p>
                <p className="text-2xl font-bold text-blue-900">{verificationStats.totalThisMonth}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Verification Section Only */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Pending Submissions ({submissions.length})</span>
          </CardTitle>
          <CardDescription>
            Review and verify student achievement submissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {submissions.map((submission) => (
              <Card key={submission.id} className="border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{submission.title}</h3>
                        {submission.type && (
                          <Badge variant="outline" className="text-xs">
                            {submission.type}
                          </Badge>
                        )}
                        <Badge className={
                          submission.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          submission.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }>
                          <span className="ml-1">{submission.status}</span>
                        </Badge>
                      </div>
                      {submission.description && (
                        <p className="text-gray-700">{submission.description}</p>
                      )}
                    </div>
                    <div className="flex flex-col space-y-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDocument(submission.document || submission.title)}
                        className="flex items-center space-x-1"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleApprove(submission.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(submission.id)}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Events: Create & List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Create Event</span>
          </CardTitle>
          <CardDescription>Share upcoming opportunities with students</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="event-title">Title</Label>
              <Input id="event-title" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} placeholder="AI Workshop" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-date">Date</Label>
              <Input id="event-date" type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} />
            </div>
            <div className="space-y-2 md:col-span-3">
              <Label htmlFor="event-description">Description</Label>
              <Textarea id="event-description" value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} placeholder="Details about the event..." />
            </div>
          </div>
          <div className="flex justify-end">
            <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleCreateEvent}>Save Event</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Created Events</CardTitle>
          <CardDescription>All events created by faculty</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {events.length === 0 && (
              <p className="text-sm text-gray-500">No events yet.</p>
            )}
            {events.map(evt => (
              <div key={evt.id} className="p-4 bg-gray-50 rounded border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{evt.title}</p>
                    <p className="text-sm text-gray-600">{evt.description}</p>
                  </div>
                  <div className="text-sm text-gray-500">{new Date(evt.date).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}